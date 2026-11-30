import { DummyLoggerStrategy } from '../../src/config/logger/dummy-logger.strategy.js';
import {
	type CollectionLimits,
	EventBus,
	MemoryPersistenceStrategy,
	type PersistenceStrategy,
} from '../../src/index.js';
import { StateManager } from '../../src/state-manager/state-manager.js';

/** A StateManager wired like the kernel does it (internal API: tests only). */
export function makeStateManager(
	options: {
		eventBus?: EventBus;
		enablePersistence?: boolean;
		strategy?: PersistenceStrategy;
		overrides?: Record<string, CollectionLimits>;
	} = {},
): { state: StateManager; eventBus: EventBus } {
	const logger = new DummyLoggerStrategy();
	const eventBus = options.eventBus ?? new EventBus({ logger });
	const state = new StateManager({
		enablePersistence: options.enablePersistence ?? false,
		persistenceStrategy: options.strategy ?? new MemoryPersistenceStrategy(),
		overrides: options.overrides ?? {},
		logger: logger,
		eventBus,
	});
	return { state, eventBus };
}
