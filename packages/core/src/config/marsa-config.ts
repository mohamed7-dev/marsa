import type { ClockProviderStrategy } from '../contract/clock-provider-strategy.js';
import type { IdGeneratorStrategy } from '../contract/id-generator-strategy.js';
import type { LoggerStrategy } from '../contract/logger-strategy.js';

export interface SystemConfigOptions {
	clockProviderStrategy?: ClockProviderStrategy;
	loggerStrategy?: LoggerStrategy;
}

export interface IdentifierConfigOptions {
	idGeneratorStrategy?: IdGeneratorStrategy;
}

export interface MarsaConfig {
	systemOptions?: SystemConfigOptions;
	identifierOptions?: IdentifierConfigOptions;
}

export interface ResolvedMarsaConfig {
	systemOptions: Required<SystemConfigOptions>;
	identifierOptions?: Required<IdentifierConfigOptions>;
}
