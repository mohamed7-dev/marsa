import { MarsaEvent } from '../marsa-event.js';

export class StateEvictedEvent extends MarsaEvent {
	constructor(
		public collection: string,
		public keys: readonly string[],
	) {
		super();
	}
}
