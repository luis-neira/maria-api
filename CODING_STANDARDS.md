# Coding standards

## Enforced by tooling — do not review

Git hooks are the only gate. They can be skipped with `--no-verify`; there is no CI.

| Rule                                         | Check                                                                         |
| -------------------------------------------- | ----------------------------------------------------------------------------- |
| Control-flow bodies use braces.              | Biome `style/useBlockStatements` via `npm run check` and the pre-commit hook. |
| DAO contract shape and undefined lookups     | Biome DAO plugins via `npm run check`.                                        |
| Formatting and import order                  | Biome formatter and organize imports via `npm run check`.                     |
| Recommended lint rules and statement spacing | Biome recommended rules and the padding plugin via `npm run check`.           |
| Type correctness                             | `npm run typecheck` via the pre-push hook.                                    |
| Tests                                        | `npm test` via the pre-push hook.                                             |
| Commit message format                        | Commitlint via the commit-msg hook.                                           |

## DAO lookup results

When a DAO checks a parent and returns its children, return `undefined` for a missing parent and `[]` for an existing parent with no children. Use `null` for explicitly nullable fields on existing records.
