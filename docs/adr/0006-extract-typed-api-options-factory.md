# Extract a typed API options factory

The vertical slices added a service and DAO pair for each database-backed operation, making the wiring in `buildApp()` longer. Define `createApiOptions(db: Conn): ApiOptions` alongside the options interface so TypeScript checks that the factory supplies every required service. Keep the factory calls explicit so each service’s DAO is visible in one place and route tests can continue passing fake services through plugin options. [Options factory](../../src/api-options.ts).

`buildApp()` still owns startup order. It registers the database plugin first and calls the factory through Fastify’s options callback once `db` is available. The wrapper still mounts the routes under `/api`, and the database plugin owns pool shutdown. This refines where the service wiring lives in ADR 0001. [App registration](../../src/app.ts) · [ADR 0001](0001-wire-services-in-build-app.md).

Keeping the factory calls inline would leave route setup and service assembly in the same function as the service list grows. An Awilix container would add registration and lifetime management. The current services are constructed once per app, so the typed factory addresses the readability issue with the existing lifecycle.
