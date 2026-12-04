import { describe, expect, it } from 'vitest';
import type { StateCollectionName } from '../src/common/index.js';
import { StateEvictedEvent } from '../src/communication/index.js';
import { MemoryPersistenceStrategy } from '../src/config/index.js';
import { makeStateManager } from './helpers/make-state-manager.js';

describe('StateManager', () => {
	it('creates uniquely named collections and describes them', () => {
		const { state } = makeStateManager();
		state.createCollection('a' as StateCollectionName, { maxEntries: 5 });
		state.createCollection('b' as StateCollectionName, { persist: true });
		expect(() => state.createCollection('a' as StateCollectionName)).toThrow(/already exists/);
		expect(() => state.createCollection(' ' as StateCollectionName)).toThrow(/non-empty/);
		expect(state.collections()).toEqual([
			{ name: 'a', size: 0, maxEntries: 5, evictionPolicy: 'oldest', persisted: false },
			{ name: 'b', size: 0, maxEntries: undefined, evictionPolicy: 'oldest', persisted: false }, // persistence disabled
		]);
		expect(state.persistence).toEqual({ enabled: false, strategy: null });
	});

	it('reports the strategy when persistence is enabled, and marks opted-in collections persisted', () => {
		const { state } = makeStateManager({ enablePersistence: true });
		state.createCollection('a' as StateCollectionName);
		state.createCollection('b' as StateCollectionName, { persist: true });
		expect(state.persistence).toEqual({ enabled: true, strategy: 'memory' });
		expect(state.collections().map((c) => c.persisted)).toEqual([false, true]);
	});

	it("applies global per-collection overrides on top of the owner's defaults", () => {
		const { state } = makeStateManager({ collectionPersistenceOverrides: { audit: { maxEntries: 2 } } });
		const audit = state.createCollection<number>('audit' as StateCollectionName, { maxEntries: 500 });
		for (let i = 0; i < 4; i++) audit.append(i);
		expect(audit.info().size).toEqual(2);
		expect(
			state.createCollection('other' as StateCollectionName, { maxEntries: 500 }).info().maxEntries,
		).toBe(500);
	});

	it('emits StateEvictedEvent when a write evicts entries', () => {
		const { state, eventBus } = makeStateManager();
		const seen: unknown[] = [];
		eventBus.registerSyncHandler({
			event: StateEvictedEvent,
			id: 'test-handler',
			handler: (options) => {
				seen.push({ collection: options.collection, keys: options.keys });
			},
		});
		const c = state.createCollection<number>('c' as StateCollectionName, { maxEntries: 1 });
		c.set('a', 1);
		c.set('b', 2);
		expect(seen).toEqual([{ collection: 'c', keys: ['a'] }]);
	});

	it('flush() and close() are no-ops when persistence is disabled', async () => {
		const { state } = makeStateManager({ strategy: new MemoryPersistenceStrategy() });
		const c = state.createCollection<number>('c' as StateCollectionName, { persist: true });
		c.set('a', 1);
		await state.hydrate();
		await state.flush();
		await state.close();
		expect(c.get('a')).toBe(1);
	});
});
