import { EventBus } from '../communication/event-bus/event-bus.js';
import { RuntimeStartedEvent } from '../communication/event-bus/events/runtime-started.event.js';
import { RuntimeStatusChangedEvent } from '../communication/event-bus/events/runtime-status-changed.event.js';
import { RuntimeStoppedEvent } from '../communication/event-bus/events/runtime-stopped.event.js';
import type { ResolvedMarsaConfig } from '../config/marsa-config.js';
import type { MarsaRuntimeStatus } from '../contract/marsa-coordinator.js';
import { MarsaError } from '../error/marsa-error.js';

/**
 * @description
 * The runtime facade. Composes the subsystems, injects their dependencies and exposes a small,
 * stable surface of commands, queries and subscriptions. Internal managers are never exposed.
 */
export class MarsaCoordinator {
	private statusValue: MarsaRuntimeStatus = 'idle';
	private stopPromise?: Promise<void>;

	private readonly eventBus: EventBus;

	constructor(private readonly resolvedMarsaConfig: ResolvedMarsaConfig) {
		this.eventBus = new EventBus({
			logger: this.resolvedMarsaConfig.systemOptions.loggerStrategy,
		});
	}

	get status(): MarsaRuntimeStatus {
		return this.statusValue;
	}

	public async start(): Promise<void> {
		if (this.statusValue === 'running') return;
		this.assertStatus('idle', 'Marsa runtime can only be started once');
		await this.setStatus('starting');
		try {
			// Do Setup
			console.log('dummy');
		} catch (error) {
			await this.setStatus('failed');
			throw error;
		}
		await this.setStatus('running');
		await this.eventBus.emit(
			new RuntimeStartedEvent(this.resolvedMarsaConfig.systemOptions.clockProviderStrategy.now()),
		);
	}

	/**
	 * @description
	 * Graceful, idempotent shutdown: processes → windows → services.
	 */
	public stop(): Promise<void> {
		// biome-ignore lint/suspicious/noAssignInExpressions: elegant
		return (this.stopPromise ??= this.doStop());
	}

	public async doStop(): Promise<void> {
		if (this.statusValue === 'starting') {
			throw new MarsaError('INVALID_STATE', 'Cannot stop while starting');
		}

		await this.setStatus('stopping');
		// Do Teardown

		await this.setStatus('stopped');

		await this.eventBus.emit(
			new RuntimeStoppedEvent(this.resolvedMarsaConfig.systemOptions.clockProviderStrategy.now()),
		);
	}

	private async setStatus(to: MarsaRuntimeStatus): Promise<void> {
		const from = this.statusValue;
		this.statusValue = to;
		await this.eventBus.emit(new RuntimeStatusChangedEvent(from, to));
	}

	private assertStatus(expected: MarsaRuntimeStatus, message: string): void {
		if (this.statusValue !== expected) {
			throw new MarsaError('INVALID_STATE', `${message} (status: ${this.statusValue})`, {
				details: {
					status: this.statusValue,
				},
			});
		}
	}
}
