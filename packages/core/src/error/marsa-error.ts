import type { MarsaErrorCode, MarsaErrorOptions } from '../contract/error.js';

/**
 * @description
 * Base class for every error raised by the runtime. Carries a stable, serializable `code`.
 */
export class MarsaError extends Error {
	readonly code: MarsaErrorCode;
	readonly details?: Readonly<Record<string, unknown>>;

	constructor(code: MarsaErrorCode, message: string, options: MarsaErrorOptions = {}) {
		super(
			message,
			options.cause !== undefined
				? {
						cause: options.cause,
					}
				: undefined,
		);
		this.name = 'DesktopError';
		this.code = code;
		this.details = options.details;
	}

	toJSON(): {
		name: string;
		code: MarsaErrorCode;
		message: string;
		details?: unknown;
	} {
		return {
			name: this.name,
			code: this.code,
			message: this.message,
			details: this.details,
		};
	}
}
