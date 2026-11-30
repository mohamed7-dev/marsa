import { MarsaError } from '../error/marsa-error.js';
import { isEvictionPolicyName } from '../persistence/eviction-policy.js';
import type { MarsaConfig } from './marsa-config.js';
import { isFn } from './validation-utils.js';

export function validateMarsaConfig(config: MarsaConfig): void {
	const issues: string[] = [];
	validateSystemOptions(config, issues);
	validateIdOptions(config, issues);
	validatePersistenceOptions(config, issues);

	if (issues.length > 0) {
		throw new MarsaError('CONFIGURATION_INVALID', `Invalid marsa configuration: ${issues.join('; ')}`, {
			details: {
				issues,
			},
		});
	}
}

export function validateSystemOptions(config: MarsaConfig, issues: string[]): void {
	if (
		config.systemOptions?.clockProviderStrategy !== undefined &&
		!isFn(config.systemOptions.clockProviderStrategy?.now)
	) {
		issues.push('clockProvider must implement now()');
	}

	if (
		config.systemOptions?.loggerStrategy !== undefined &&
		!(['debug', 'info', 'warn', 'error'] as const).every((k) =>
			isFn(config.systemOptions?.loggerStrategy?.[k]),
		)
	) {
		issues.push('logger must implement debug/info/warn/error');
	}
}

export function validateIdOptions(config: MarsaConfig, issues: string[]): void {
	if (
		config.identifierOptions?.idGeneratorStrategy !== undefined &&
		!isFn(config.identifierOptions.idGeneratorStrategy.generate)
	) {
		issues.push('idGenerator must implement generate()');
	}
}

export function validatePersistenceOptions(config: MarsaConfig, issues: string[]): void {
	const strategy = config.persistenceOptions?.persistenceStrategy;
	if (
		strategy !== undefined &&
		(typeof strategy?.name !== 'string' || !isFn(strategy.load) || !isFn(strategy.apply))
	) {
		issues.push('persistenceStrategy must implement name, load() and apply()');
	}

	const collections = config.persistenceOptions?.collections;
	if (collections !== undefined) {
		if (collections === null || typeof collections !== 'object')
			issues.push('collections must be an object');
		else {
			for (const [name, limits] of Object.entries(collections)) {
				if (
					limits?.maxEntries !== undefined &&
					(!Number.isInteger(limits.maxEntries) || limits.maxEntries < 1)
				)
					issues.push(`collections.${name}.maxEntries must be a positive integer`);
				if (limits?.evictionPolicy !== undefined && !isEvictionPolicyName(limits.evictionPolicy))
					issues.push(
						`collections.${name}.evictionPolicy "${String(limits.evictionPolicy)}" is not supported`,
					);
			}
		}
	}
}
