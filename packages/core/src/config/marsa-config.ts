import type { ClockProviderStrategy } from '../contract/clock-provider-strategy.js';
import type { IdGeneratorStrategy } from '../contract/id-generator-strategy.js';
import type { LoggerStrategy } from '../contract/logger-strategy.js';
import type { PersistenceStrategy } from '../contract/persistence-strategy.js';
import type { CollectionLimits } from '../contract/state.js';

export interface SystemConfigOptions {
	clockProviderStrategy?: ClockProviderStrategy;
	loggerStrategy?: LoggerStrategy;
}

export interface IdentifierConfigOptions {
	idGeneratorStrategy?: IdGeneratorStrategy;
}

export interface PersistenceConfigOptions {
	persistenceStrategy?: PersistenceStrategy;
	collections?: Readonly<Record<string, CollectionLimits>>;
}

export interface MarsaConfig {
	systemOptions?: SystemConfigOptions;
	identifierOptions?: IdentifierConfigOptions;
	persistenceOptions?: PersistenceConfigOptions;
}

export interface ResolvedMarsaConfig {
	systemOptions: Required<SystemConfigOptions>;
	identifierOptions: Required<IdentifierConfigOptions>;
	persistenceOptions: Required<PersistenceConfigOptions>;
}
