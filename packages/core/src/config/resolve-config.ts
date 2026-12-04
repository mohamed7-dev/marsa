import { DefaultClockProviderStrategy } from './clock-provider/default-clock-provider.strategy.js';
import { DefaultIdGeneratorStrategy } from './id-generator/default-id-generator.strategy.js';
import { DummyLoggerStrategy } from './logger/dummy-logger.strategy.js';
import type { MarsaConfig, ResolvedMarsaConfig } from './marsa-config.js';
import { MemoryPersistenceStrategy } from './persistence/memory-persistence.strategy.js';
import { validateMarsaConfig } from './validate-config.js';

/**
 * @description
 * Validates and normalizes configuration, reporting every problem at once.
 */
export function resolveMarsaConfig(config: MarsaConfig = {}): ResolvedMarsaConfig {
	validateMarsaConfig(config);

	return {
		systemOptions: {
			clockProviderStrategy:
				config.systemOptions?.clockProviderStrategy ?? new DefaultClockProviderStrategy(),
			loggerStrategy: config.systemOptions?.loggerStrategy ?? new DummyLoggerStrategy(),
		},
		identifierOptions: {
			idGeneratorStrategy:
				config.identifierOptions?.idGeneratorStrategy ?? new DefaultIdGeneratorStrategy(),
		},
		persistenceOptions: {
			enablePersistence:
				config.persistenceOptions?.enablePersistence ??
				config.stateOptions?.scope === 'session-persisted',
			persistenceStrategy:
				config.persistenceOptions?.persistenceStrategy ?? new MemoryPersistenceStrategy(),
			collections: { ...config.persistenceOptions?.collections },
		},
		stateOptions: {
			scope: 'transient',
			collections: { ...config.stateOptions?.collections },
		},
	};
}
