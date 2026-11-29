import { filter, Observable, Subject, takeUntil } from 'rxjs';
import type { ClassType } from '../../common/types/utils.js';
import { notNullOrUndefined } from '../../common/utils/not-null-or-undefined.js';
import type { SyncHandlerOptions, Unsubscribe } from '../../contract/event-bus.js';
import type { LoggerStrategy } from '../../contract/logger-strategy.js';
import { MarsaError } from '../../error/marsa-error.js';
import type { MarsaEvent } from './marsa-event.js';

const ContextName = 'EventBus';

interface EventBusDeps {
	logger: LoggerStrategy;
}

export class EventBus {
	private readonly stream = new Subject<MarsaEvent>();
	private readonly destroy$ = new Subject<void>();
	private syncHandlers = new Map<ClassType<MarsaEvent>, Array<SyncHandlerOptions<any>>>();

	constructor(private readonly deps: EventBusDeps) {}

	public clear(): void {
		this.destroy$.next();
		this.destroy$.complete();
		this.stream.complete();
		this.syncHandlers.clear();
	}

	public registerSyncHandler<Event extends MarsaEvent>(options: SyncHandlerOptions<Event>): Unsubscribe {
		const normalizedEvents = Array.isArray(options.event) ? options.event : [options.event];
		for (const event of normalizedEvents) {
			const handlerOptions = this.syncHandlers.get(event);
			if (handlerOptions?.some((item) => item.id === options.id)) {
				throw new MarsaError(
					'DUPLICATE_SYNC_EVENT_HANDLER',
					`Duplicate event handler "${options.id}" for ${event.name}`,
				);
			}
		}

		for (const event of normalizedEvents) {
			const handlerOptions = this.syncHandlers.get(event);
			if (handlerOptions) {
				handlerOptions.push(options);
			} else {
				this.syncHandlers.set(event, [options]);
			}

			this.syncHandlers.set(
				event,
				this.sortSyncHandlers(this.syncHandlers.get(event) as Array<SyncHandlerOptions<any>>),
			);
		}

		return (): void => {
			for (const event of normalizedEvents) {
				const handlers = this.syncHandlers.get(event);
				if (!handlers) {
					continue;
				}
				const remaining = handlers.filter((handler) => handler !== options);
				if (remaining.length > 0) {
					this.syncHandlers.set(event, remaining);
				} else {
					this.syncHandlers.delete(event);
				}
			}
		};
	}

	/**
	 * @description
	 * Returns a transient stream of matching events that completes during shutdown.
	 * @param event Constructor used to filter published events.
	 * @returns An observable that completes when the event bus shuts down.
	 */
	public ofType<Event extends MarsaEvent>(event: ClassType<Event>): Observable<Event> {
		return this.stream.asObservable().pipe(
			takeUntil(this.destroy$),
			filter((e) => e.constructor === event || e.constructor.name === event.name),
			filter(notNullOrUndefined),
		) as Observable<Event>;
	}

	public async emit<Event extends MarsaEvent>(event: Event): Promise<void> {
		this.stream.next(event);

		const eventHandlers = this.syncHandlers.get(event.constructor as ClassType<MarsaEvent>) ?? [];

		for (const handlerOptions of eventHandlers) {
			const start = Date.now();
			try {
				await handlerOptions.handler(event);
			} catch (error) {
				const reason = error instanceof Error ? error.message : String(error);
				throw new MarsaError(
					error instanceof MarsaError ? error.code : 'SERVICE_FAILED',
					`Event handler "${handlerOptions.id}" failed while handling "${event.constructor.name}": ${reason}`,
					{
						cause: error,
					},
				);
			}
			const duration = Date.now() - start;
			this.deps.logger.debug(
				`Event handler "${handlerOptions.id}" completed in ${duration}ms`,
				ContextName,
			);
			if (duration > 100) {
				this.deps.logger.warn(
					[
						`Event handler "${handlerOptions.id}" is slow (${duration}ms).`,
						'Consider moving heavy work to a background job.',
					].join('\n'),
					ContextName,
				);
			}
		}
	}

	private sortSyncHandlers(handlerOptions: Array<SyncHandlerOptions<any>>): Array<SyncHandlerOptions<any>> {
		const sortedHandlers: Array<SyncHandlerOptions<any>> = [];
		const lookup = new Map<string, SyncHandlerOptions<any>>();

		for (const handler of handlerOptions) {
			lookup.set(handler.id, handler);
		}

		const processSyncHandler = (handlerOptions: SyncHandlerOptions<any>): void => {
			if (handlerOptions.after) {
				const dependency = lookup.get(handlerOptions.after);

				if (dependency) {
					if (dependency.id === handlerOptions.id) {
						throw new MarsaError(
							'EVENT_HANDLER_CIRCULAR_DEPENDENCY',
							`Circular dependency between "${handlerOptions.id}" and "${dependency.id}"`,
						);
					}
					processSyncHandler(dependency);
				}
			}

			sortedHandlers.push(handlerOptions);

			if (handlerOptions.before) {
				const dependency = lookup.get(handlerOptions.before);
				if (dependency) {
					if (dependency.before === handlerOptions.id) {
						throw new MarsaError(
							'EVENT_HANDLER_CIRCULAR_DEPENDENCY',
							`Circular dependency between "${handlerOptions.id}" and "${dependency.id}"`,
						);
					}
					// a previous handler could have placed this dependency after it
					// the current handler asks this dependency to be executed after it
					// so we have to reposition the dependency in the ordered array to be after
					// current handler being processed

					sortedHandlers.splice(
						sortedHandlers.findIndex((x) => x.id === dependency.id),
						1,
					);

					processSyncHandler(dependency);
				}
			}
		};

		for (const handlerOptionsItem of handlerOptions) {
			processSyncHandler(handlerOptionsItem);
		}

		return sortedHandlers;
	}
}
