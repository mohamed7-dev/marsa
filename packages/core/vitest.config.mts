import { defineConfig } from 'vitest/config';
import { commonVitestConfig } from '../../vitest.shared.mjs';

export default defineConfig({
	test: {
		...commonVitestConfig,
		include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
	},
});
