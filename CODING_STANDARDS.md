# Coding standards

## Enforced by tooling — do not review

Git hooks are the only gate. They can be skipped with `--no-verify`; there is no CI.

| Rule                                                                                                              | Check                                                                          |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Control-flow bodies use braces.                                                                                   | Biome `style/useBlockStatements` via `npm run check` and the pre-commit hook.  |
| Feature test directories mirror source directories.                                                               | `scripts/check-feature-layout.ts` via `npm run check` and the pre-commit hook. |
| DAO contract shape and undefined lookups                                                                          | Biome DAO plugins via `npm run check`.                                         |
| Formatting and import order                                                                                       | Biome formatter and organize imports via `npm run check`.                      |
| Recommended lint rules and statement spacing                                                                      | Biome recommended rules and the padding plugin via `npm run check`.            |
| Type correctness                                                                                                  | `npm run typecheck` via the pre-push hook.                                     |
| Tests                                                                                                             | `npm test` via the pre-push hook.                                              |
| Database identifier naming (including the irregular plural `states_of_life`)                                      | `test/integration/db/migrations/database-naming.test.ts` via `npm test`.       |
| Commit message format                                                                                             | Commitlint via the commit-msg hook.                                            |
| Services import Node built-ins, application errors and type-only contracts; they never import another service.    | Biome `noRestrictedImports` and dependency plugins via `npm run check`.        |
| DAOs import Kysely, the database module and their own service contract with `import type`.                        | Biome `noRestrictedImports` and dependency plugins via `npm run check`.        |
| Routes and schemas import Fastify and plugins, TypeBox, shared modules, the API options type, routes and schemas. | Biome `noRestrictedImports` and dependency plugins via `npm run check`.        |

## Layer responsibilities

**Why:** Keeping business rules independent of HTTP and storage makes them reusable and keeps the use case in charge of its data needs.

**What to compare against:** [API architecture](docs/api-architecture.md) and [ADR-0005](docs/adr/0005-services-own-dao-contracts.md).

- ❌ Put a business rule in a route or SQL query, expose table-shaped data as the service contract, or throw an HTTP status from a service.
- ✅ Put the rule in the service, define the contract around the use case, and raise an application error code.

## DAO lookup results

When a DAO checks a parent and returns its children, return `undefined` for a missing parent and `[]` for an existing parent with no children. Use `null` for explicitly nullable fields on existing records.

## Nested modules

**Why:** A collection with its own behavior needs a clear place for that behavior; a field returned only with its parent does not.

**What to compare against:** The [API architecture](docs/api-architecture.md#resource-modules) and sibling resources with similar endpoints, behavior, and queries.

- ❌ Put a nested collection's endpoint and queries in the parent modules.
- ✅ Give a nested collection its own routes, service, and DAO when it has its own endpoint, application behavior, or queries. Keep a nested field returned with its parent in the parent modules.

## Names

**Why:** Shared domain terms make code and API contracts recognizable across resources.

**What to compare against:** [GLOSSARY.md](GLOSSARY.md). Existing `oop-` and `sol-` names may stay until someone changes them.

- ❌ Name a new Church precept resource `precepts` or a State of life resource `audiences`.
- ✅ Spell out domain terms in new names, such as `church-precepts` and `state-of-life`, without adding abbreviations.

## Sibling resources

**Why:** Consistent resources are easier for clients to discover and use.

**What to compare against:** A sibling resource with the same kind of operation, including its error messages, OpenAPI summaries and descriptions, and contract shape.

- ❌ Give a new sibling endpoint a different missing-resource message or response shape without a reason.
- ✅ Match the sibling's wording and contract shape when the same behavior applies.

## Departures

**Why:** A concrete reason lets reviewers assess a departure and future contributors understand it.

**What to compare against:** The applicable convention and the requirements of the change.

- ❌ Depart from a convention without recording why.
- ✅ Record the concrete reason for the departure in the change.

## Related guidance

Use [testing style](docs/testing-style.md) and [writing good tests](docs/writing-good-tests.md) for testing judgments, and [database naming](docs/database-naming.md) for database naming judgments.
