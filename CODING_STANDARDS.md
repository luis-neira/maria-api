# Coding standards

## Enforced by tooling — do not review

Git hooks are the only gate. They can be skipped with `--no-verify`; there is no CI.

| Rule                                                                   | Check                                                                            |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Control-flow bodies use braces.                                        | Biome `style/useBlockStatements` via `npm run check` and the pre-commit hook.    |
| Feature test directories mirror source directories.                    | `scripts/check-feature-layout.ts` via `npm run check` and the pre-commit hook.   |
| Selected layer import restrictions                                     | Biome `style/noRestrictedImports` via `npm run check`. See the boundaries below. |
| Formatting, import order, recommended lint rules and statement spacing | Biome via `npm run check`.                                                       |
| Type correctness                                                       | `npm run typecheck` via the pre-push hook.                                       |
| Tests                                                                  | `npm test` via the pre-push hook.                                                |
| Commit message format                                                  | Commitlint via the commit-msg hook.                                              |

Biome checks imports, re-exports and literal dynamic imports by module path in files named `*-service.ts`, `*-dao.ts`, `*-routes.ts` and `*-schemas.ts`. It restricts services from importing services, DAOs, database modules, Fastify, Kysely and TypeBox. It restricts DAOs from importing routes, schemas, Fastify and TypeBox, and restricts routes and schemas from importing DAOs, database modules and Kysely. The composition root is unrestricted.

Single-file slices such as `list.ts` need manual review for these boundaries because the layer rules match file names. In both layouts, review dependencies outside the configured patterns, including computed imports, CommonJS `require` calls and changes to layer filenames.

## Layer responsibilities

Apply the same review checks to single-file and multi-file slices. Each slice covers one API operation. [Slice layout guidance](docs/references/api-architecture.md#slice-layout).

- The route handler handles HTTP concerns and calls the service.
- The service owns the application rules, defines the data it needs and raises application error codes.
- The DAO runs queries and returns the shape declared by the service.

See the [resource module responsibilities](docs/references/api-architecture.md#resource-modules) and [ADR on service-owned DAO contracts](docs/adr/0005-services-own-dao-contracts.md).

## Dependency boundaries

**Why:** Services define use cases independently of HTTP and database frameworks, and the composition root wires the layers together.

**What to compare against:** [API architecture: Resource modules](docs/references/api-architecture.md#resource-modules), [ADR-0001](docs/adr/0001-wire-services-in-build-app.md) and [ADR-0005](docs/adr/0005-services-own-dao-contracts.md). The import check above covers only selected module paths and file names.

- ❌ Import another service into a service, or import a different service's contract or a service value into a DAO.
- ✅ Inject another service through the composition root when needed. A DAO implements its own service's contract. Use `import type` when the contract is in a separate file.

## DAO contracts

**Why:** The service owns the contract it needs, and type checking should catch incompatible DAO results.

**What to compare against:** The service contract and sibling DAO factories.

- ❌ Return a DAO object whose methods do not satisfy the service contract.
- ✅ Check the returned object against the service contract, such as with `satisfies`.

## DAO lookup results

**Why:** The service must tell a missing parent apart from an empty collection so it raises `NOT_FOUND` only when the parent is missing.

**What to compare against:** [API architecture: DAO lookup results](docs/references/api-architecture.md#dao-lookup-results).

- ❌ Return `[]` or `null` for a missing parent.
- ✅ Return `undefined` for a missing parent and `[]` for an existing parent with no children.

## Nested modules

**Why:** A collection with its own behavior needs a clear place for that behavior; a field returned only with its parent does not.

**What to compare against:** [API architecture: Nested collections](docs/references/api-architecture.md#nested-collections) and sibling resources with similar endpoints, behavior, and queries.

- ❌ Put a nested collection's endpoint and queries in the parent modules.
- ✅ Put the nested collection's slices in its own subdirectory. Keep a field returned only with its parent in the parent slice.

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

Review database names against [database naming](docs/references/database-naming.md); tooling does not check these conventions.
