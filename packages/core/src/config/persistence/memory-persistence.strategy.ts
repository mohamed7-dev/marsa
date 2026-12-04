import type { PersistenceStrategy, StoredEntry, WriteOp } from '../../contract/persistence-strategy.js';

const clone = <T>(value: T): T => structuredClone(value);

/**
 * @description
 * Default strategy. Keeps persisted collections in a plain in-memory store, isolated from live
 * state by structured cloning. Survives restarts of a runtime only if the same instance is
 * handed to the next `createDesktop()`; it does not survive a page reload.
 */
export class MemoryPersistenceStrategy implements PersistenceStrategy {
	private stores = new Map<string, Map<string, StoredEntry>>();
	public readonly name: 'memory' = 'memory';

	public load(collection: string): StoredEntry[] {
		return [...(this.stores.get(collection)?.values() ?? [])].map(clone);
	}

	public purge(prefix: string): void {
		for (const name of [...this.stores.keys()]) {
			if (name.startsWith(prefix)) this.stores.delete(name);
		}
	}

	public apply(collection: string, ops: readonly WriteOp[]): void {
		// Stage first so a non-cloneable value cannot leave the batch half-applied.
		const staged = ops.map((op) =>
			op.type === 'put' ? ({ type: 'put', entry: clone(op.entry) } as const) : op,
		);
		let store = this.stores.get(collection);
		if (!store) {
			store = new Map();
			this.stores.set(collection, store);
		}
		for (const op of staged) {
			if (op.type === 'put') store.set(op.entry.key, op.entry);
			else store.delete(op.key);
		}
	}
}
