/** Port implemented by storage backends (memory, localStorage, IndexedDB, ...). */

export interface StoredEntry<T = unknown> {
	readonly key: string;
	readonly value: T;
	/** Monotonic per-collection insertion sequence; defines age for eviction and ordering on load. */
	readonly seq: number;
}

export type WriteOp =
	| { readonly type: 'put'; readonly entry: StoredEntry }
	| { readonly type: 'delete'; readonly key: string };

/**
 * @description
 * A persistence strategy is a dumb, collection-addressed key/value backend. It knows nothing
 * about capacity or eviction: the persistence adapter decides what to write and delete.
 * Values are plain, structured-cloneable data.
 */
export interface PersistenceStrategy {
	readonly name: string;
	/**
	 * True if what is written here survives a hard page reload (IndexedDB, localStorage…). The
	 * in-memory strategy is not durable. Required for `scope: "session-persisted"`.
	 */
	readonly durable?: boolean;
	/** Called once, lazily, before the first load. */
	open?(): void | Promise<void>;
	/** Return every stored entry of the collection (any order). */
	load(collection: string): readonly StoredEntry[] | Promise<readonly StoredEntry[]>;
	/** Apply a batch of writes. Deleting a missing key is a no-op. Should be atomic if possible. */
	apply(collection: string, ops: readonly WriteOp[]): void | Promise<void>;
	/** Deletes every collection whose name starts with `prefix` (used to wipe a session's data). Optional: a slower fallback is used otherwise. */
	purge?(prefix: string): void | Promise<void>;
	/** Called once on shutdown, after the final flush. */
	close?(): void | Promise<void>;
}
