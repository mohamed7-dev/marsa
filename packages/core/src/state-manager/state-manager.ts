import { StateEvictedEvent } from '../communication/event-bus/events/state-evicted.event.js';
import type { EventBus } from '../communication/index.js';
import type { LoggerStrategy } from '../contract/logger-strategy.js';
import type { PersistenceStrategy } from '../contract/persistence-strategy.js';
import type {
	CollectionInfo,
	CollectionLimits,
	CollectionOptions,
	StateCollection,
} from '../contract/state.js';
import { MarsaError } from '../error/marsa-error.js';
import { PersistenceAdapter } from '../persistence/persistence-adapter.js';

export interface StateManagerDeps {
	/** Global switch. When false, state lives in memory only and the strategy is never touched. */
	enablePersistence: boolean;
	persistenceStrategy: PersistenceStrategy;
	/** Per-collection overrides of limits, keyed by collection name. */
	overrides: Readonly<Record<string, CollectionLimits>>;
	logger: LoggerStrategy;
	eventBus: EventBus;
}

export class StateManager {
	private readonly adapter: PersistenceAdapter;

	constructor(private readonly deps: StateManagerDeps) {
		this.adapter = new PersistenceAdapter({
			enabled: deps.enablePersistence,
			strategy: deps.persistenceStrategy,
			logger: deps.logger,
			onEvict: (collection, keys): Promise<void> =>
				deps.eventBus.emit(new StateEvictedEvent(collection, keys)),
		});
	}

	get persistence(): { readonly enabled: boolean; readonly strategy: string | null } {
		return {
			enabled: this.adapter.enabled,
			strategy: this.adapter.enabled ? this.adapter.strategyName : null,
		};
	}

	public createCollection<T>(name: string, options: CollectionOptions<T> = {}): StateCollection<T> {
		if (typeof name !== 'string' || name.trim() === '') {
			throw new MarsaError('INVALID_ARGUMENT', 'Collection name must be a non-empty string');
		}
		const merged: CollectionOptions<T> = { ...options };
		const override = Object.hasOwn(this.deps.overrides, name) ? this.deps.overrides[name] : undefined;
		if (override?.maxEntries !== undefined) merged.maxEntries = override.maxEntries;
		if (override?.evictionPolicy !== undefined) merged.evictionPolicy = override.evictionPolicy;
		return this.adapter.createCollection<T>(name, merged);
	}

	public hydrate(): Promise<void> {
		return this.adapter.hydrate();
	}

	public flush(): Promise<void> {
		return this.adapter.flush();
	}

	/** Final flush and strategy shutdown. */
	public close(): Promise<void> {
		return this.adapter.close();
	}

	public collections(): readonly CollectionInfo[] {
		return this.adapter.describe();
	}
}
