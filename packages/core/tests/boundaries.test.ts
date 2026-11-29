import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '../src');
const files = (dir: string): string[] =>
	readdirSync(dir).flatMap((f) =>
		statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : f.endsWith('.ts') ? [join(dir, f)] : [],
	);

describe('architecture boundaries', () => {
	const all = files(SRC).map((f) => ({
		path: relative(SRC, f),
		text: readFileSync(f, 'utf8'),
	}));

	it('core never touches the DOM or a UI framework', () => {
		for (const { path, text } of all) {
			expect(text, path).not.toMatch(/from ["'](react|react-dom|lit|vue|svelte)["']/);
			expect(text, path).not.toMatch(/\b(document|localStorage|HTMLElement)\./);
		}
	});

	it('only the marsa coordinator depends on the concrete MarsaCoordinator', () => {
		for (const { path, text } of all.filter(
			(f) => !f.path.startsWith('marsa-coordinator/') && f.path !== 'index.ts',
		)) {
			expect(text, path).not.toMatch(/from ["']\.\.\/marsa-coordinator\//);
		}
	});
});
