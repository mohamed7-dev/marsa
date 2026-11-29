import type { ClockProviderStrategy } from '../../contract/clock-provider-strategy.js';

export class DefaultClockProviderStrategy implements ClockProviderStrategy {
	public now(): number {
		return Date.now();
	}
}
