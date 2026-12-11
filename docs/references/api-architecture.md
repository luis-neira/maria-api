# API architecture

Apply these conventions to new and changed code for database-backed API resources. Bring the parts being changed into alignment; untouched parts do not require restructuring. A change may depart from these conventions for a concrete reason documented in the change.

## Resource modules

Give each resource separate routes, service, and DAO modules:

- **Routes** handle HTTP concerns, including parameter validation, response schemas, and plugin registration. They call the service.
- **Services** handle application behavior and translate DAO results into application outcomes. Business rules belong here, not in routes or SQL queries. Services raise application error codes, not HTTP statuses. For example, a service raises a `NOT_FOUND` error when a requested resource is missing. Services do not depend on Fastify requests or replies and do not contain SQL or database queries. A service does not import other services or DAOs; the [composition root](../adr/0001-wire-services-in-build-app.md) injects the ones it needs.
- **DAOs** (data access objects) hold a resource's database queries. Each `*-dao.ts` file exports a factory, such as `createChurchPreceptsDao(db)`, that returns the query methods its service's contract declares. The composition root creates each DAO and injects it into its service. Call these DAOs, not repositories. A DAO imports only its own service's contract, using `import type`. Follow the [DAO lookup results](#dao-lookup-results) rules.

The API plugin discovers top-level resource routes at `src/features/<resource>/*-routes.ts` and prefixes them with the resource directory name. Route files outside that pattern are not discovered automatically. A parent route plugin registers its nested route plugins explicitly, including their prefixes. Add endpoint integration tests when introducing routes so a missing registration is visible.

## Nested collections

Give a nested collection its own routes, service, and DAO modules when it has its own endpoint, application behavior, or database queries. A nested field returned as part of its parent can remain with the parent.

## DAO lookup results

When a DAO checks a parent and returns its children, it returns `undefined` for a missing parent and `[]` for an existing parent with no children. Use `null` only for explicitly nullable fields on existing records.

## Example: Church precepts

For a Church precept's questions, the [route](../../src/features/church-precepts/questions/church-precept-questions-routes.ts) calls the [service](../../src/features/church-precepts/questions/church-precept-questions-service.ts), which asks the [DAO](../../src/features/church-precepts/questions/church-precept-questions-dao.ts) for the ordered questions. If the precept is missing, the DAO returns `undefined` and the service raises `NOT_FOUND`.

Use this resource to understand the boundaries, not as a requirement to copy every name or implementation detail.
