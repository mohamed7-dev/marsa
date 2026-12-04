# 0002 -- Sessions, state scopes and reload restore

## Two lifetimes

State has exactly one of two lifetime owners (`StateLifetimeOwner`). **Persistence is limited to the lifetime of its scope**: there is no
other kind of "life-long" persistence.

| Lifetime Owner | Lifetime                                                       | What lives there                                                                                                                                     |
| -------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **system**     | outlives sessions (and, with a durable strategy, page reloads) | `settings` (user preferences), `applications` (serializable metadata + uninstall decisions), `audit`, and the machinery: `sessions`, `local-session` |
| **session**    | exists only while a session is active; wiped when it ends      | `processes`, `windows`, `workspaces`, `grants`, and every collection a service opens (unless it says `scope: "system"`)                              |

`audit`, `applications`, `settings`, `sessions` and `local-session` are **fixed** to system scope (configuration cannot
override it, `bootstrap` throws). Other collections can be moved with `persistenceOptions.collections[name].lifetimeOwner`.

## `stateOptions.scope`: transient or session-persisted

```ts
bootstrap({
	stateOptions: { scope: "session-persisted" },
	persistenceOptions: {
		persistenceStrategy: indexedDbStrategy /* durable: true */,
	},
});
```

| `scope`                 | Session state                                           | After a hard reload                                                                              |
| ----------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `"transient"` (default) | memory only                                             | the session is resumed (if its strategy says so) but workspaces, windows, processes start afresh |
| `"session-persisted"`   | mirrored to the strategy, under the session's namespace | **restored as it was**, for as long as the session is active                                     |

`session-persisted` **requires** a strategy that survives a reload: `PersistenceStrategy.durable === true` (an
IndexedDB-backed strategy is the host's to provide; the core ships only the in-memory one, which is not durable). Config
validation rejects it otherwise, and rejects `enablePersistence: false`; it implies `enablePersistence`. System-scoped
state persists whenever persistence is enabled, independently of `scope`.
