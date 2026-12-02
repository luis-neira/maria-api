# API architecture

Apply these conventions to new and changed code for database-backed API resources. Bring the parts being changed into alignment; untouched parts do not require restructuring. A change may depart from these conventions for a concrete reason documented in the change.

## Resource modules

Give each resource separate routes, service, and repository modules:

- **Routes** handle HTTP concerns, including parameter validation, response schemas, and plugin registration. They call the service.
- **Services** handle application behavior and translate repository results into application outcomes. For example, a service raises a `NOT_FOUND` error when a requested resource is missing. Services do not depend on Fastify requests or replies and do not contain SQL or database queries.
- **Repositories** handle database access. Follow the repository lookup rules in [AGENTS.md](../AGENTS.md#repository-lookups).

Give a nested collection its own routes, service, and repository modules when it has its own endpoint, application behavior, or database queries. A nested field returned as part of its parent can remain with the parent.

## Example: Church precepts

The [Church precepts resource](../src/church-precepts/) has routes, service, and repository modules. Its [questions collection](../src/church-precepts/questions/) has its own modules. The questions repository returns an ordered collection or `undefined` when the parent is missing; the questions service turns a missing parent into a `NOT_FOUND` error.

Use this resource to understand the boundaries, not as a requirement to copy every name or implementation detail. For example, another resource may use an ID rather than a number for lookups.
