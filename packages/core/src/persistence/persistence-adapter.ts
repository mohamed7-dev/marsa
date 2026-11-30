import { toError } from '../common/utils/to-errors.js';
import type { LoggerStrategy } from '../contract/logger-strategy.js';
import type { PersistenceStrategy } from '../contract/persistence-strategy.js';
import type { CollectionInfo, CollectionOptions, StateCollection } from '../contract/state.js';
import { MarsaError } from '../error/marsa-error.js';
import { PersistedCollection } from './persisted-collection.js';

const LOG_CONTEXT = 'PersistenceAdapter';

/**
 * INTERNAL. Not exported from the package and not meant to be used directly: the StateManager
 * is its only client. It creates collections, enforces `maxEntries`/eviction on every write and
 * mirrors persisted collections to the configured strategy (write-behind, batched, serialized).
 */
export interface PersistenceAdapterOptions {
	/** Global switch. When false the strategy is never touched. */
	enabled: boolean;
	strategy: PersistenceStrategy;
	logger: LoggerStrategy;
	onEvict?(collection: string, keys: readonly string[]): Promise<void>;
}

export class PersistenceAdapter {
	private readonly collections = new Map<string, PersistedCollection<any>>();
	private flushScheduled = false;
	private flushChain: Promise<void> = Promise.resolve();
	private hydrationChain: Promise<void> = Promise.resolve();

	private opened = false;
	private isClosed = false;

	constructor(private readonly options: PersistenceAdapterOptions) {}

	get enabled(): boolean {
		return this.options.enabled;
	}

	get closed(): boolean {
		return this.isClosed;
	}

	get strategyName(): string {
		return this.options.strategy.name;
	}

	public createCollection<T>(name: string, options: CollectionOptions<T> = {}): StateCollection<T> {
		if (this.collections.has(name)) {
			throw new MarsaError('DUPLICATE_COLLECTION_REGISTRATION', `Collection "${name}" already exists`);
		}
		const collection = new PersistedCollection<T>(name, options, this);
		this.collections.set(name, collection);
		return collection;
	}

	public describe(): CollectionInfo[] {
		return [...this.collections.values()].map((c) => c.info());
	}

	/** Writes all queued operations. Failed batches stay queued and are retried by the next flush. */
	public flush(): Promise<void> {
		const run = this.flushChain.catch(() => {}).then(() => this.drain());
		this.flushChain = run;
		return run;
	}

	/** Loads every persisted, not-yet-hydrated collection. Rejects with PERSISTENCE_FAILED. */
	public hydrate(): Promise<void> {
		const run = this.hydrationChain.catch(() => {}).then(() => this.hydrateNow());
		this.hydrationChain = run;
		return run;
	}

	/** Final flush, then closes the strategy. Later writes only affect memory. */
	public async close(): Promise<void> {
		if (this.isClosed) return;
		let failure: unknown;
		try {
			await this.flush();
		} catch (error) {
			failure = error;
		}
		this.isClosed = true;
		if (this.opened) {
			try {
				await this.options.strategy.close?.();
			} catch (error) {
				failure ??= new MarsaError(
					'PERSISTENCE_FAILED',
					`Strategy "${this.strategyName}" failed to close: ${toError(error).message}`,
					{ cause: error },
				);
			}
		}
		if (failure) throw failure;
	}

	// ---- used by PersistedCollection ------------------------------------------

	public schedule(): void {
		if (!this.options.enabled || this.isClosed || this.flushScheduled) return;
		this.flushScheduled = true;
		queueMicrotask(() => {
			this.flushScheduled = false;
			this.flush().catch((error) =>
				this.options.logger.warn('Background persistence flush failed; will retry', LOG_CONTEXT, {
					error: toError(error).message,
				}),
			);
		});
	}

	public notifyEvicted(collection: string, keys: readonly string[]): void {
		this.report(() => this.options.onEvict?.(collection, keys), 'eviction listener');
	}

	public report(fn: () => void | Promise<void>, label: string): void {
		const logError = (error: unknown): void => {
			this.options.logger.error(`Persistence ${label} threw`, LOG_CONTEXT, {
				error: toError(error).message,
			});
		};
		try {
			const result = fn();
			if (result) void result.catch(logError);
		} catch (error) {
			logError(error);
		}
	}

	// ---- internals --------------------------------------------------------------

	private async hydrateNow(): Promise<void> {
		if (!this.options.enabled || this.isClosed) return;
		const pending = [...this.collections.values()].filter((c) => c.needsHydration);
		if (pending.length === 0) return;
		if (!this.opened) {
			try {
				await this.options.strategy.open?.();
			} catch (error) {
				throw new MarsaError(
					'PERSISTENCE_FAILED',
					`Strategy "${this.strategyName}" failed to open: ${toError(error).message}`,
					{ cause: error },
				);
			}
			this.opened = true;
		}
		for (const collection of pending) await collection.hydrate(this.options.strategy);
	}

	private async drain(): Promise<void> {
		if (!this.options.enabled || this.isClosed) return;
		const failed: string[] = [];
		let firstError: unknown;
		for (const collection of this.collections.values()) {
			const ops = collection.takePending();
			if (ops.length === 0) continue;
			try {
				await this.options.strategy.apply(collection.name, ops);
			} catch (error) {
				collection.requeue(ops);
				failed.push(collection.name);
				firstError ??= error;
			}
		}
		if (failed.length > 0) {
			throw new MarsaError(
				'PERSISTENCE_FAILED',
				`Failed to persist collection(s) ${failed.join(', ')}: ${toError(firstError).message}`,
				{
					cause: firstError,
					details: { collections: failed },
				},
			);
		}
	}
}
