export interface IdGeneratorStrategy {
	generate(prefix: string): string;
}
