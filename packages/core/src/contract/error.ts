export type MarsaErrorCode =
	| 'CONFIGURATION_INVALID'
	| 'DUPLICATE_SYNC_EVENT_HANDLER'
	| 'SERVICE_FAILED'
	| 'EVENT_HANDLER_CIRCULAR_DEPENDENCY'
	| 'INVALID_STATE'
	| 'INVALID_ARGUMENT'
	| 'DUPLICATE_COLLECTION_REGISTRATION'
	| 'PERSISTENCE_FAILED'
	| 'NO_ACTIVE_SESSION';

export interface MarsaErrorOptions {
	details?: Readonly<Record<string, unknown>>;
	cause?: unknown;
}
