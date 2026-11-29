export type MarsaErrorCode =
	| 'CONFIGURATION_INVALID'
	| 'DUPLICATE_SYNC_EVENT_HANDLER'
	| 'SERVICE_FAILED'
	| 'EVENT_HANDLER_CIRCULAR_DEPENDENCY'
	| 'INVALID_STATE';

export interface MarsaErrorOptions {
	details?: Readonly<Record<string, unknown>>;
	cause?: unknown;
}
