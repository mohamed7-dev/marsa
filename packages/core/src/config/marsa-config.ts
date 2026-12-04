import type { StateCollectionName } from '../common/constants/collection-names.js';
import type { ClockProviderStrategy } from '../contract/clock-provider-strategy.js';
import type { IdGeneratorStrategy } from '../contract/id-generator-strategy.js';
import type { LoggerStrategy } from '../contract/logger-strategy.js';
import type { PersistenceStrategy } from '../contract/persistence-strategy.js';
import type { CollectionLimits, StateCollectionOptions } from '../contract/state.js';

export interface SystemConfigOptions {
	clockProviderStrategy?: ClockProviderStrategy;
	loggerStrategy?: LoggerStrategy;
}

export interface IdentifierConfigOptions {
	idGeneratorStrategy?: IdGeneratorStrategy;
}

export interface PersistenceConfigOptions {
	enablePersistence?: boolean;
	persistenceStrategy?: PersistenceStrategy;
	collections?: Readonly<Record<StateCollectionName | string, CollectionLimits>>;
}

export interface StateConfigOptions {
	scope?: 'transient' | 'session-persisted';
	collections?: Readonly<Record<StateCollectionName | string, StateCollectionOptions>>;
}

export interface MarsaConfig {
	systemOptions?: SystemConfigOptions;
	identifierOptions?: IdentifierConfigOptions;
	persistenceOptions?: PersistenceConfigOptions;
	stateOptions?: StateConfigOptions;
}

export interface ResolvedMarsaConfig {
	systemOptions: Required<SystemConfigOptions>;
	identifierOptions: Required<IdentifierConfigOptions>;
	persistenceOptions: Required<PersistenceConfigOptions>;
	stateOptions: Required<StateConfigOptions>;
}
