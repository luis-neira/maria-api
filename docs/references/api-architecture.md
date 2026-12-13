# API architecture

Apply these conventions to new and changed code for database-backed API resources. Bring the parts being changed into alignment; untouched parts do not require restructuring. A change may depart from these conventions for a concrete reason documented in the change.

## Resource modules

Organize each resource into vertical slices, one per operation. Keep the route, service, and DAO responsibilities distinct in either file layout.

- **Routes** handle HTTP concerns, including parameter validation, response schemas, and plugin registration. They call the service.
- **Services** own business rules and declare the DAO methods and result types they need. They translate DAO results into application outcomes, such as raising `NOT_FOUND` when a record is missing. Services are independent of Fastify and database queries. Declare dependencies as contracts and let the composition root supply the implementations. [Composition root](../adr/0001-wire-services-in-build-app.md).
- **DAOs** (data access objects) hold database queries. Each DAO factory returns the methods its service declares and checks the implementation with `satisfies`. In a multi-file slice, the DAO imports that contract with `import type`. Follow the [DAO lookup results](#dao-lookup-results) rules.

`buildApp()` creates the DAOs, injects them into the services, and passes the services to the route plugins through `ApiOptions`.

## Slice layout

- **Single file.** Keep the route, service, and DAO together when the operation is easy to read end to end. One query and a short missing-record check often fit this layout. Commandments, Social Teaching themes, Order of Penance, State of life categories, and States of life use it. [List Duties in a State of life examination](../../src/features/states-of-life/examination/duties/list.ts).
- **Multiple files.** Give the operation its own directory with `*-routes.ts`, `*-service.ts`, and `*-dao.ts` files when separate files make the layers easier to review. These filenames also let Biome enforce the layer import restrictions. [Church precepts](#example-church-precepts).

Keep request and response schemas with the route. Put an entity schema used by several operations in the module that owns the entity and derive its TypeScript type with `Type.Static`. The States of life resource and the category's nested list both use the same definition. [State of life schema](../../src/features/states-of-life/state-of-life.ts), [list States of life by category](../../src/features/state-of-life-categories/states-of-life/list.ts).

## Route registration

The API plugin discovers route plugins at `src/features/<resource>/*-routes.ts` and mounts them under `/api/<resource>`. Keep the resource's registration plugin at that level. It mounts each operation or nested route group explicitly with `app.register`. [API plugin](../../src/plugins/api.ts), [Commandments registration](../../src/features/commandments/commandments-routes.ts).

When forwarding options to a child plugin, omit the parent's `prefix` because Fastify has already applied it. Set a relative prefix when mounting a nested route. For example, States of life mounts the examination at `/:key/examination`, the examination mounts Duties at `/duties`, and Duties mounts questions at `/:dutyId/questions`. Add endpoint integration tests for new routes to catch missing registration or incorrect prefixes. [States of life registration](../../src/features/states-of-life/states-of-life-routes.ts), [examination registration](../../src/features/states-of-life/examination/examination-routes.ts), [Duties registration](../../src/features/states-of-life/examination/duties/duties-routes.ts).

## Nested collections

Keep a nested collection's operations in its own subdirectory, such as `examination/duties/questions/`. A nested field returned as part of its parent can remain with the parent.

## DAO lookup results

When a DAO checks a parent and returns its children, it returns `undefined` for a missing parent and `[]` for an existing parent with no children. Use `null` only for explicitly nullable fields on existing records.

## Example: Church precepts

The Church precepts resource groups its route, service, and DAO files by operation in `list/`, `get-by-id/`, and `questions/list/`. Each route defines its own HTTP schema and uses the shared Church precept definition from the resource directory.

For a Church precept's questions, the route calls the service, which asks the DAO for the ordered questions. If the precept is missing, the DAO returns `undefined` and the service raises `NOT_FOUND`. [Route](../../src/features/church-precepts/questions/list/church-precept-questions-routes.ts), [service](../../src/features/church-precepts/questions/list/church-precept-questions-service.ts), [DAO](../../src/features/church-precepts/questions/list/church-precept-questions-dao.ts).
