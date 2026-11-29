import type { MarsaConfig } from './config/marsa-config.js';
import { resolveMarsaConfig } from './config/resolve-config.js';
import { MarsaCoordinator } from './marsa-coordinator/marsa-coordinator.js';

/**
 * @description
 * Validates configuration and composes a new, not-yet-started Marsa runtime.
 */
export function bootstrap(marsaConfig: MarsaConfig): MarsaCoordinator {
	return new MarsaCoordinator(resolveMarsaConfig(marsaConfig));
}
