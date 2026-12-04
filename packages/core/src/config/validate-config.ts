import { MarsaError } from '../error/marsa-error.js';
import { isEvictionPolicyName } from '../persistence/eviction-policy.js';
import type { MarsaConfig } from './marsa-config.js';
import { isFn } from './validation-utils.js';

export function validateMarsaConfig(config: MarsaConfig): void {
	const issues: string[] = [];
	validateSystemOptions(config, issues);
	validateIdOptions(config, issues);
	validatePersistenceOptions(config, issues);
	validateStateOptions(config, issues);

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
		issues.push('systemOptions.clockProvider must implement now()');
	}

	if (
		config.systemOptions?.loggerStrategy !== undefined &&
		!(['debug', 'info', 'warn', 'error'] as const).every((k) =>
			isFn(config.systemOptions?.loggerStrategy?.[k]),
		)
	) {
		issues.push('systemOptions.logger must implement debug/info/warn/error');
	}
}

export function validateIdOptions(config: MarsaConfig, issues: string[]): void {
	if (
		config.identifierOptions?.idGeneratorStrategy !== undefined &&
		!isFn(config.identifierOptions.idGeneratorStrategy.generate)
	) {
		issues.push('identifierOptions.idGenerator must implement generate()');
	}
}

export function validatePersistenceOptions(config: MarsaConfig, issues: string[]): void {
	const strategy = config.persistenceOptions?.persistenceStrategy;
	if (
		strategy !== undefined &&
		(typeof strategy?.name !== 'string' || !isFn(strategy.load) || !isFn(strategy.apply))
	) {
		issues.push('persistenceOptions.persistenceStrategy must implement name, load() and apply()');
	}

	const collections = config.persistenceOptions?.collections;
	if (collections !== undefined) {
		if (collections === null || typeof collections !== 'object')
			issues.push('persistenceOptions.collections must be an object');
		else {
			for (const [name, limits] of Object.entries(collections)) {
				if (
					limits?.maxEntries !== undefined &&
					(!Number.isInteger(limits.maxEntries) || limits.maxEntries < 1)
				)
					issues.push(
						`persistenceOptions.collections.${name}.maxEntries must be a positive integer`,
					);
				if (limits?.evictionPolicy !== undefined && !isEvictionPolicyName(limits.evictionPolicy))
					issues.push(
						`persistenceOptions.collections.${name}.evictionPolicy "${String(limits.evictionPolicy)}" is not supported`,
					);
			}
		}
	}
	const enablePersistence = config.persistenceOptions?.enablePersistence;

	if (enablePersistence !== undefined && typeof enablePersistence !== 'boolean') {
		issues.push('persistenceOptions.enablePersistence must be a boolean');
	}
}

export function validateStateOptions(config: MarsaConfig, issues: string[]): void {
	const strategy = config.persistenceOptions?.persistenceStrategy;
	const scope = config.stateOptions?.scope ?? 'transient';
	if (scope !== 'transient' && scope !== 'session-persisted')
		issues.push(`stateOptions.scope must be "transient" or "session-persisted"`);
	if (scope === 'session-persisted') {
		if (config.persistenceOptions?.enablePersistence === false)
			issues.push(
				`stateOptions.scope: "session-persisted" needs persistence: it cannot be combined with persistenceOptions.enablePersistence: false`,
			);
		if (strategy?.durable !== true) {
			issues.push(
				`stateOptions.scope: "session-persisted" needs a persistenceStrategy that survives a page reload (durable: true, e.g. IndexedDB); the default in-memory strategy cannot restore anything after a hard reload`,
			);
		}
	}

	const collections = config.stateOptions?.collections;
	if (collections !== undefined) {
		if (collections === null || typeof collections !== 'object')
			issues.push('stateOptions.collections must be an object');
		else {
			for (const [name, stateOptions] of Object.entries(collections)) {
				if (stateOptions?.lifetimeOwner !== undefined)
					issues.push(
						`stateOptions.collections.${name}.lifetimeOwner must be a valid StateLifetimeOwner`,
					);
			}
		}
	}
}
