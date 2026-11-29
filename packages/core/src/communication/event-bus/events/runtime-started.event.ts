import { MarsaEvent } from '../marsa-event.js';

export class RuntimeStartedEvent extends MarsaEvent {
	constructor(public at: number) {
		super();
	}
}
