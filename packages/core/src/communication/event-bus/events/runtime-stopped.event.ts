import { MarsaEvent } from '../marsa-event.js';

export class RuntimeStoppedEvent extends MarsaEvent {
	constructor(public at: number) {
		super();
	}
}
