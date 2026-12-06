# Coding standards

## Enforced by tooling — do not review

Git hooks are the only gate. They can be skipped with `--no-verify`; there is no CI.

| Rule                                                                         | Check                                                                          |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Control-flow bodies use braces.                                              | Biome `style/useBlockStatements` via `npm run check` and the pre-commit hook.  |
| Feature test directories mirror source directories.                          | `scripts/check-feature-layout.ts` via `npm run check` and the pre-commit hook. |
| Formatting and import order                                                  | Biome formatter and organize imports via `npm run check`.                      |
| Recommended lint rules and statement spacing                                 | Biome recommended rules and the padding plugin via `npm run check`.            |
| Type correctness                                                             | `npm run typecheck` via the pre-push hook.                                     |
| Tests                                                                        | `npm test` via the pre-push hook.                                              |
| Database identifier naming (including the irregular plural `states_of_life`) | `test/integration/db/migrations/database-naming.test.ts` via `npm test`.       |
| Commit message format                                                        | Commitlint via the commit-msg hook.                                            |
