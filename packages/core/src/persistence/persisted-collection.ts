import { toError } from '../common/utils/to-errors.js';
import type { EvictionPolicy } from '../contract/eviction-policy-strategy.js';
import type { PersistenceStrategy, StoredEntry, WriteOp } from '../contract/persistence-strategy.js';
import type {
	CollectionInfo,
	CollectionOptions,
	StateCollection,
	StateLifetimeOwner,
} from '../contract/state.js';
import { MarsaError } from '../error/marsa-error.js';
import { resolveEvictionPolicy } from './eviction-policy.js';
import type { PersistenceAdapter } from './persistence-adapter.js';

const opKey = (op: WriteOp): string => (op.type === 'put' ? op.entry.key : op.key);

export class PersistedCollection<T> implements StateCollection<T> {
	private readonly index = new Map<string, StoredEntry<T>>(); // oldest → newest
	private readonly pending = new Map<string, WriteOp>(); // latest op per key
	private hydrated: boolean;
	private readonly shouldPersist: boolean;
	private nextSeq = 1;
	private readonly evictionPolicy: EvictionPolicy;
	private readonly maxEntries?: number;
	readonly lifetimeOwner: StateLifetimeOwner;
	private boundTo: string | null = null;
	/** Whether it lives and dies with a session (and so needs one to be bound). */
	readonly sessionScoped: boolean;

	constructor(
		readonly name: string,
		private readonly options: CollectionOptions<T>,
		private readonly adapter: PersistenceAdapter,
	) {
		const { maxEntries } = options;
		if (maxEntries !== undefined && (!Number.isInteger(maxEntries) || maxEntries < 1)) {
			throw new MarsaError(
				'INVALID_ARGUMENT',
				`Collection "${name}": maxEntries must be a positive integer`,
			);
		}
		this.maxEntries = maxEntries;
		this.evictionPolicy = resolveEvictionPolicy(options.evictionPolicy ?? 'oldest');
		this.lifetimeOwner = options.lifetimeOwner ?? 'session';
		this.sessionScoped = adapter.scopeAware && this.lifetimeOwner === 'session';
		// Session-scoped state is only mirrored to storage when the desktop opted in (scope "session-persisted").
		this.shouldPersist =
			adapter.persistenceEnabled &&
			options.persist === true &&
			(!this.sessionScoped || adapter.persistSessionState);
		// Persisted collections must be restored before they may be written, so a restart can
		// never interleave new entries with (or overwrite) what is still in the store.
		this.hydrated = !this.shouldPersist;
	}

	get isPersisted(): boolean {
		return this.shouldPersist;
	}

	/** Where this collection lives in the strategy: its own name, or inside the bound session's namespace. */
	get storageName(): string {
		return this.sessionScoped && this.boundTo !== null
			? `sessions/${encodeURIComponent(this.boundTo)}/${this.name}`
			: this.name;
	}

	get size(): number {
		return this.index.size;
	}

	get needsHydration(): boolean {
		return this.shouldPersist && !this.hydrated;
	}

	public get(key: string): T | undefined {
		return this.index.get(key)?.value;
	}

	public has(key: string): boolean {
		return this.index.has(key);
	}

	public set(key: string, value: T): void {
		this.assertWritable();
		const existing = this.index.get(key);
		const entry: StoredEntry<T> = { key, value, seq: existing?.seq ?? this.nextSeq++ };
		this.index.set(key, entry); // Map keeps the original position of an existing key
		this.queue({ type: 'put', entry });
		this.enforceCapacity(key);
	}

	public append(value: T): string {
		this.assertWritable();
		let key = String(this.nextSeq);
		while (this.index.has(key)) key = String(++this.nextSeq);
		this.set(key, value);
		return key;
	}

	public delete(key: string): boolean {
		this.assertWritable();
		if (!this.index.delete(key)) return false;
		this.queue({ type: 'delete', key });
		return true;
	}

	public clear(): void {
		this.assertWritable();
		for (const key of this.index.keys()) this.queue({ type: 'delete', key });
		this.index.clear();
	}

	public keys(): string[] {
		return [...this.index.keys()];
	}

	public values(): T[] {
		return [...this.index.values()].map((e) => e.value);
	}

	public entries(): [string, T][] {
		return [...this.index.values()].map((e) => [e.key, e.value]);
	}

	public info(): CollectionInfo {
		return {
			name: this.name,
			size: this.size,
			maxEntries: this.maxEntries,
			evictionPolicy: this.evictionPolicy.name,
			persisted: this.shouldPersist,
		};
	}

	public async hydrate(strategy: PersistenceStrategy): Promise<void> {
		if (!this.needsHydration) return;
		let stored: readonly StoredEntry[];
		try {
			stored = await strategy.load(this.name);
		} catch (error) {
			throw new MarsaError(
				'PERSISTENCE_FAILED',
				`Failed to load collection "${this.name}": ${toError(error).message}`,
				{ cause: error },
			);
		}
		let maxSeq = 0;
		for (const entry of [...stored].sort((a, b) => a.seq - b.seq)) {
			this.index.set(entry.key, { key: entry.key, value: entry.value as T, seq: entry.seq });
			maxSeq = Math.max(maxSeq, entry.seq);
		}
		this.nextSeq = maxSeq + 1;
		this.hydrated = true;
		this.enforceCapacity(undefined); // limits may have shrunk since the data was written
	}

	public takePending(): WriteOp[] {
		const ops = [...this.pending.values()];
		this.pending.clear();
		return ops;
	}

	public requeue(ops: readonly WriteOp[]): void {
		for (const op of ops) if (!this.pending.has(opKey(op))) this.pending.set(opKey(op), op);
	}

	public bind(sessionId: string): void {
		this.discard();
		this.boundTo = sessionId;
		this.hydrated = !this.shouldPersist;
	}

	public unbind(): void {
		this.discard();
		this.boundTo = null;
		this.hydrated = !this.shouldPersist;
	}

	private discard(): void {
		this.index.clear();
		this.pending.clear();
		this.nextSeq = 1;
	}

	private queue(op: WriteOp): void {
		if (
			!this.shouldPersist ||
			this.adapter.closed ||
			(this.sessionScoped && this.adapter.sessionStateFrozen)
		) {
			return;
		}
		this.pending.set(opKey(op), op);
		this.adapter.schedule();
	}

	// Generated by AI, needs testing
	private enforceCapacity(protectedKey: string | undefined): void {
		const max = this.maxEntries;
		if (max === undefined) return;
		const overflow = this.index.size - max;
		if (overflow <= 0) return;

		const { canEvict } = this.options;
		const index = this.index;
		function* candidates(): Generator<StoredEntry<T>> {
			for (const entry of index.values()) {
				if (entry.key === protectedKey) continue; // never evict what is being written
				if (canEvict && !canEvict(entry.value)) continue;
				yield entry;
			}
		}

		const victims = this.evictionPolicy.selectVictims(candidates(), overflow);
		if (victims.length === 0) return; // nothing evictable: allowed to exceed the limit for now
		const evicted: { key: string; value: T }[] = [];
		for (const key of victims) {
			const entry = this.index.get(key);
			if (!entry) continue;
			this.index.delete(key);
			this.queue({ type: 'delete', key });
			evicted.push({ key, value: entry.value });
		}
		this.adapter.report(() => this.options.onEvict?.(evicted), `onEvict handler of "${this.name}"`);
		this.adapter.notifyEvicted(this.name, victims);
	}

	private assertWritable(): void {
		if (this.sessionScoped && this.boundTo === null) {
			throw new MarsaError(
				'NO_ACTIVE_SESSION',
				`"${this.name}" belongs to the session and there is none: sign in first`,
			);
		}
		if (!this.hydrated) {
			throw new MarsaError(
				'INVALID_STATE',
				`Collection "${this.name}" is persisted and must be hydrated before it is written (start the desktop first)`,
			);
		}
	}
}
