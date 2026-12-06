# API architecture

Apply these conventions to new and changed code for database-backed API resources. Bring the parts being changed into alignment; untouched parts do not require restructuring. A change may depart from these conventions for a concrete reason documented in the change.

## Resource modules

Give each resource separate routes, service, and DAO modules:

- **Routes** handle HTTP concerns, including parameter validation, response schemas, and plugin registration. They call the service.
- **Services** handle application behavior and translate DAO results into application outcomes. Business rules belong here, not in routes or SQL queries. Services raise application error codes, not HTTP statuses. For example, a service raises a `NOT_FOUND` error when a requested resource is missing. Services do not depend on Fastify requests or replies and do not contain SQL or database queries. A service does not import other services or DAOs; the [composition root](../adr/0001-wire-services-in-build-app.md) injects the ones it needs.
- **DAOs** (data access objects) hold a resource's database queries. Each `*-dao.ts` file exports a factory, such as `createChurchPreceptsDao(db)`, that returns the query methods its service's contract declares. The composition root creates each DAO and injects it into its service. Call these DAOs, not repositories. A DAO imports only its own service's contract, using `import type`. Follow the [DAO lookup results](#dao-lookup-results) rules.

## Nested collections

Give a nested collection its own routes, service, and DAO modules when it has its own endpoint, application behavior, or database queries. A nested field returned as part of its parent can remain with the parent.

## DAO lookup results

When a DAO checks a parent and returns its children, it returns `undefined` for a missing parent and `[]` for an existing parent with no children. Use `null` only for explicitly nullable fields on existing records.

## Example: Church precepts

The [Church precepts resource](../../src/features/church-precepts/) has routes, service, and DAO modules. Its [questions collection](../../src/features/church-precepts/questions/) has its own modules. The questions DAO returns an ordered collection or `undefined` when the parent is missing; the questions service turns a missing parent into a `NOT_FOUND` error.

Use this resource to understand the boundaries, not as a requirement to copy every name or implementation detail. For example, another resource may use an ID rather than a number for lookups.
