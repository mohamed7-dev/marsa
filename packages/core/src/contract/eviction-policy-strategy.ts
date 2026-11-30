import type { StoredEntry } from './persistence-strategy.js';

export type EvictionPolicyName = 'oldest';

export interface EvictionPolicy {
	readonly name: EvictionPolicyName;
	/**
	 * Pick up to `count` victims. `candidates` are already filtered to evictable entries and
	 * are yielded oldest-first (insertion order).
	 */
	selectVictims<T>(candidates: Iterable<StoredEntry<T>>, count: number): string[];
}
