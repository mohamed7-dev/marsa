import type { PersistenceStrategy, StoredEntry, WriteOp } from '../../contract/persistence-strategy.js';

const clone = <T>(value: T): T => structuredClone(value);

export class MemoryPersistenceStrategy implements PersistenceStrategy {
	stores = new Map<string, Map<string, StoredEntry>>();
	public readonly name: 'memory' = 'memory';

	public load(collection: string): StoredEntry[] {
		return [...(this.stores.get(collection)?.values() ?? [])].map(clone);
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
