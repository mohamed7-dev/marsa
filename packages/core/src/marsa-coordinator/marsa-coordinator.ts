import { toError } from '../common/utils/to-errors.js';
import { EventBus } from '../communication/event-bus/event-bus.js';
import { RuntimeStartedEvent } from '../communication/event-bus/events/runtime-started.event.js';
import { RuntimeStatusChangedEvent } from '../communication/event-bus/events/runtime-status-changed.event.js';
import { RuntimeStoppedEvent } from '../communication/event-bus/events/runtime-stopped.event.js';
import type { ResolvedMarsaConfig } from '../config/marsa-config.js';
import type { MarsaRuntimeStatus } from '../contract/marsa-coordinator.js';
import { MarsaError } from '../error/marsa-error.js';
import { StateManager } from '../state-manager/state-manager.js';

const LOG_CONTEXT = 'MarsaCoordinator';

/**
 * @description
 * The runtime facade. Composes the subsystems, injects their dependencies and exposes a small,
 * stable surface of commands, queries and subscriptions. Internal managers are never exposed.
 */
export class MarsaCoordinator {
	private statusValue: MarsaRuntimeStatus = 'idle';
	private stopPromise?: Promise<void>;

	private readonly eventBus: EventBus;
	private readonly stateManager: StateManager;

	constructor(private readonly resolvedMarsaConfig: ResolvedMarsaConfig) {
		this.eventBus = new EventBus({
			logger: this.resolvedMarsaConfig.systemOptions.loggerStrategy,
		});
		// Central state: every subsystem keeps its records in collections created here.
		this.stateManager = new StateManager({
			enablePersistence: resolvedMarsaConfig.persistenceOptions.enablePersistence,
			persistenceStrategy: resolvedMarsaConfig.persistenceOptions.persistenceStrategy,
			collectionPersistenceOverrides: resolvedMarsaConfig.persistenceOptions.collections,
			collectionStateOverrides: resolvedMarsaConfig.stateOptions.collections,
			logger: this.resolvedMarsaConfig.systemOptions.loggerStrategy,
			eventBus: this.eventBus,
			scopeManagementEnabled: true,
			persistSessionState: resolvedMarsaConfig.stateOptions.scope === 'session-persisted',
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
			await this.stateManager.hydrate(); // restore persisted collections (no-op unless enabled)

			// login manager should be opened here
		} catch (error) {
			await this.stateManager.close().catch((e) =>
				this.resolvedMarsaConfig.systemOptions.loggerStrategy.error(
					'Failed to close persistence after failed start',
					LOG_CONTEXT,
					{
						error: toError(e).message,
					},
				),
			);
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
	 * Graceful, idempotent shutdown: processes → windows.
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
		// login manager should be disposed here
		// Final flush so nothing queued is lost; a persistence failure must not block shutdown.
		await this.stateManager.close().catch((error) =>
			this.resolvedMarsaConfig.systemOptions.loggerStrategy.error(
				'Persistence flush failed during shutdown',
				LOG_CONTEXT,
				{
					error: toError(error).message,
				},
			),
		);
		this.stateManager.freezeSessionState();
		// Final flush so nothing queued is lost; a persistence failure must not block shutdown.
		await this.stateManager.close().catch((error) =>
			this.resolvedMarsaConfig.systemOptions.loggerStrategy.error(
				'Persistence flush failed during shutdown',
				LOG_CONTEXT,
				{
					error: toError(error).message,
				},
			),
		);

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
