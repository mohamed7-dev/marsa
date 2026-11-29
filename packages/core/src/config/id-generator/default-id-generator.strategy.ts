import type { IdGeneratorStrategy } from '../../contract/id-generator-strategy.js';

export class DefaultIdGeneratorStrategy implements IdGeneratorStrategy {
	public generate(prefix: string): string {
		const counters = new Map<string, number>();
		const next = (counters.get(prefix) ?? 0) + 1;
		counters.set(prefix, next);
		return `${prefix}_${next}`;
	}
}
