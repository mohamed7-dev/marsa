export type {
	IdentifierConfigOptions,
	MarsaConfig,
	PersistenceConfigOptions,
	SystemConfigOptions,
} from './marsa-config.js';

// State & persistence. The adapter and state manager are internal: state is reached through
// the MarsaCoordinator, and persistence is customized only by supplying a strategy.
export { MemoryPersistenceStrategy } from './persistence/memory-persistence.strategy.js';
