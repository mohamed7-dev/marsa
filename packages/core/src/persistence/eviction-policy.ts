import type { EvictionPolicy, EvictionPolicyName } from '../contract/eviction-policy-strategy.js';
import type { StoredEntry } from '../contract/persistence-strategy.js';
import { MarsaError } from '../error/marsa-error.js';

export class OldestEvictionPolicy implements EvictionPolicy {
	public readonly name: 'oldest' = 'oldest';
	selectVictims<T>(candidates: Iterable<StoredEntry<T>>, count: number): string[] {
		const victims: string[] = [];
		for (const candidate of candidates) {
			if (victims.length >= count) break;
			victims.push(candidate.key);
		}
		return victims;
	}
}

const POLICIES: Readonly<Record<EvictionPolicyName, EvictionPolicy>> = { oldest: new OldestEvictionPolicy() };

export function isEvictionPolicyName(value: unknown): value is EvictionPolicyName {
	return typeof value === 'string' && Object.hasOwn(POLICIES, value);
}

export function resolveEvictionPolicy(name: unknown): EvictionPolicy {
	if (!isEvictionPolicyName(name)) {
		throw new MarsaError(
			'INVALID_ARGUMENT',
			`Unknown eviction policy "${String(name)}" (supported: ${Object.keys(POLICIES).join(', ')})`,
		);
	}
	return POLICIES[name];
}
