# 0001 — Headless core; the runtime owns the model

**Status:** accepted · **Source:** Architecture plan v1.0

- The core has no DOM or UI-framework dependency (enforced by `tests/boundaries.test.ts`).
- Application definitions, processes and windows are distinct entities.
- Presentation adapters are clients: they observe events and issue commands. They never hold authoritative process or window state.
- Applications receive a scoped `ApplicationContext`, never the `MarsaCoordinator` or a raw manager.
