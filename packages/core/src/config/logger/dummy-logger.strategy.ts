import type { LoggerStrategy } from '../../contract/logger-strategy.js';

export class DummyLoggerStrategy implements LoggerStrategy {
	debug(): void {}
	info(): void {}
	warn(): void {}
	error(): void {}
}
