/** Contracts for centrally managed state collections. */

import type { EvictionPolicyName } from './eviction-policy-strategy.js';

/**
 * Who owns the lifetime of a collection's data:
 *  - "system":  outlives sessions (installed applications, settings, the audit log)
 *  - "session": exists only while a session is active and is wiped when it ends (the default)
 */
export type StateLifetimeOwner = 'system' | 'session';

export interface StateCollectionOptions {
	/** Override of a collection's scope. Rejected for collections whose scope is fixed by the runtime. */
	lifetimeOwner?: StateLifetimeOwner;
}

export interface CollectionLimits {
	/** Maximum number of entries. Omitted = unbounded. */
	maxEntries?: number;
	/** Which entries are dropped when a write exceeds `maxEntries`. Default: "oldest". */
	evictionPolicy?: EvictionPolicyName;
}

export interface CollectionOptions<T = unknown> extends CollectionLimits, StateCollectionOptions {
	/** The runtime owns this collection's scope; configuration cannot override it. */
	fixedScope?: boolean;
	/**
	 * Mirror this collection to the persistence strategy and restore it on start.
	 * Only effective when the runtime is created with `enablePersistence: true`. Default: false.
	 */
	persist?: boolean;
	/**
	 * Entries for which this returns false are never evicted (the collection may then exceed
	 * `maxEntries` until they become evictable). Default: everything is evictable.
	 */
	canEvict?(value: T): boolean;
	/** Called synchronously after entries were evicted by a write. */
	onEvict?(evicted: ReadonlyArray<{ readonly key: string; readonly value: T }>): void;
}

export interface CollectionInfo {
	readonly name: string;
	readonly size: number;
	readonly maxEntries?: number;
	readonly evictionPolicy: EvictionPolicyName;
	/** True when this collection is actually mirrored to a persistence strategy. */
	readonly persisted: boolean;
}

/**
 * Synchronous, insertion-ordered key/value collection. Treat stored values as immutable.
 * Writes enforce `maxEntries`; persisted collections are mirrored write-behind.
 */
export interface StateCollection<T> {
	readonly name: string;
	readonly size: number;
	get(key: string): T | undefined;
	has(key: string): boolean;
	/** Insert or replace. Replacing keeps the entry's original age. */
	set(key: string, value: T): void;
	/** Insert under a generated, ever-increasing key (for log-like collections). */
	append(value: T): string;
	delete(key: string): boolean;
	clear(): void;
	/** Oldest → newest. */
	keys(): string[];
	values(): T[];
	entries(): [string, T][];
	info(): CollectionInfo;
}
