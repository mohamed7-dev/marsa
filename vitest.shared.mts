const isRunningInCI = process.env.CI;

export const commonVitestConfig = {
	testTimeout: isRunningInCI ? 30 * 1000 : 15 * 1000,
	/**
	 * In CI, Running testing through all packages concurrently
	 * leads to contention because vitest sizes its workers pool
	 * to the runners CPU cores.
	 *
	 * - Limiting the vitest process to only 1 worker addresses this issue.
	 */
	maxWorkers: isRunningInCI ? 1 : undefined,
};
