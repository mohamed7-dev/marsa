import { globSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const packageRoot = fileURLToPath(new URL('.', import.meta.url));
const sourceDirectory = resolve(packageRoot, 'src');
const componentStyles = Object.fromEntries(
	globSync('components/**/*.scss', { cwd: sourceDirectory })
		.filter((style) => !basename(style).startsWith('_'))
		.map((style) => [style.slice(0, -'.scss'.length), resolve(sourceDirectory, style)]),
);

export default defineConfig({
	root: packageRoot,
	build: {
		outDir: 'src',
		emptyOutDir: false,
		rollupOptions: {
			input: componentStyles,
			output: {
				assetFileNames: '[name][extname]',
			},
		},
	},
});
