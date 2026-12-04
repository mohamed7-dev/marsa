import type { StateCollectionName } from '../common/constants/collection-names.js';
import { StateEvictedEvent } from '../communication/event-bus/events/state-evicted.event.js';
import type { EventBus } from '../communication/index.js';
import type { LoggerStrategy } from '../contract/logger-strategy.js';
import type { PersistenceStrategy } from '../contract/persistence-strategy.js';
import type {
	CollectionInfo,
	CollectionLimits,
	CollectionOptions,
	StateCollection,
	StateCollectionOptions,
} from '../contract/state.js';
import { MarsaError } from '../error/marsa-error.js';
import { PersistenceAdapter } from '../persistence/persistence-adapter.js';

export interface StateManagerDeps {
	/** Global switch. When false, state lives in memory only and the strategy is never touched. */
	enablePersistence: boolean;
	persistenceStrategy: PersistenceStrategy;
	/** Per-collection overrides of limits, keyed by collection name. */
	collectionPersistenceOverrides: Readonly<Record<StateCollectionName | string, CollectionLimits>>;
	/** Per-collection overrides of state, keyed by collection name. */
	collectionStateOverrides: Readonly<Record<StateCollectionName | string, StateCollectionOptions>>;
	logger: LoggerStrategy;
	eventBus: EventBus;
	/** Manage session scoping: session-scoped collections exist only while a session is bound. Default false (everything always available). */
	scopeManagementEnabled?: boolean;
	/** Mirror session-scoped collections to the strategy (`scope: "session-persisted"`). Default false. */
	persistSessionState?: boolean;
}

export class StateManager {
	private readonly adapter: PersistenceAdapter;

	constructor(private readonly deps: StateManagerDeps) {
		this.adapter = new PersistenceAdapter({
			persistenceEnabled: deps.enablePersistence,
			strategy: deps.persistenceStrategy,
			logger: deps.logger,
			onEvict: (collection, keys): Promise<void> =>
				deps.eventBus.emit(new StateEvictedEvent(collection, keys)),
			scopeManagementEnabled: deps.scopeManagementEnabled,
			persistSessionState: deps.persistSessionState,
		});
	}

	get persistence(): { readonly enabled: boolean; readonly strategy: string | null } {
		return {
			enabled: this.adapter.persistenceEnabled,
			strategy: this.adapter.persistenceEnabled ? this.adapter.strategyName : null,
		};
	}

	public createCollection<T>(
		name: StateCollectionName,
		options: CollectionOptions<T> = {},
	): StateCollection<T> {
		if (typeof name !== 'string' || name.trim() === '') {
			throw new MarsaError('INVALID_ARGUMENT', 'Collection name must be a non-empty string');
		}
		const merged: CollectionOptions<T> = { ...options };
		const persistenceOverride = Object.hasOwn(this.deps.collectionPersistenceOverrides, name)
			? this.deps.collectionPersistenceOverrides[name]
			: undefined;
		if (persistenceOverride?.maxEntries !== undefined) {
			merged.maxEntries = persistenceOverride.maxEntries;
		}
		if (persistenceOverride?.evictionPolicy !== undefined) {
			merged.evictionPolicy = persistenceOverride.evictionPolicy;
		}

		const stateOverride = Object.hasOwn(this.deps.collectionStateOverrides, name)
			? this.deps.collectionStateOverrides[name]
			: undefined;

		if (stateOverride?.lifetimeOwner !== undefined) {
			if (options.fixedScope) {
				throw new MarsaError(
					'CONFIGURATION_INVALID',
					`The scope of "${name}" is fixed by the runtime (${options.lifetimeOwner ?? 'session'}) and cannot be overridden`,
				);
			}
			merged.lifetimeOwner = stateOverride.lifetimeOwner;
		}
		return this.adapter.createCollection<T>(name, merged);
	}

	/** The session whose state the session-scoped collections currently hold. */
	public boundSession(): string | null {
		return this.adapter.session;
	}

	/** Stops persisting session-scoped writes: what is stored now is what a reload will restore. */
	public freezeSessionState(): void {
		this.adapter.freezeSessionState();
	}

	public bindSession(sessionId: string): Promise<void> {
		return this.adapter.bindSession(sessionId);
	}

	public unbindSession(): void {
		this.adapter.unbindSession();
	}

	public purgeSession(sessionId: string): Promise<void> {
		return this.adapter.purgeSession(sessionId);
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
