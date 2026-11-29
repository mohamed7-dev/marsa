import type { ClassType } from '../common/types/utils.js';
import type { MarsaEvent } from '../communication/event-bus/marsa-event.js';

export interface SyncHandlerOptions<Event extends MarsaEvent> {
	/**
	 * @description
	 * Unique identifier used for ordering
	 */
	id: string;
	event: ClassType<Event> | Array<ClassType<Event>>;
	handler: (event: Event) => void | Promise<void>;
	/**
	 * @description
	 * Identifier of a handler that this handler should run before
	 */
	before?: string;
	/**
	 * @description
	 * Identifier of a handler that this handler should run after
	 */
	after?: string;
}

export type Unsubscribe = () => void;
