import type { MarsaRuntimeStatus } from '../../../contract/marsa-coordinator.js';
import { MarsaEvent } from '../marsa-event.js';

export class RuntimeStatusChangedEvent extends MarsaEvent {
	constructor(
		public from: MarsaRuntimeStatus,
		public to: MarsaRuntimeStatus,
	) {
		super();
	}
}
