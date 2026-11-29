const config = {
	"*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}": [() => "pnpm run lint:fix", () => "pnpm run format:fix"],
	"*.{json,md,yml,yaml}": () => "pnpm run format:fix",
};

export default config;
