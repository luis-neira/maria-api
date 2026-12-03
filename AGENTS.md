## Repository lookups

Return `undefined` when a repository lookup finds no matching resource. When the lookup also checks a parent and returns its children, return `undefined` for a missing parent and `[]` for an existing parent with no children. Use `null` for explicitly nullable fields on existing records.

## Coding style

Follow `docs/coding-style.md` when adding or changing code.

## Testing style

Follow `docs/testing-style.md` when adding, moving, or changing tests or test helpers.
Consult `docs/writing-good-tests.md` when writing or changing tests, adding mocks, or adding test helpers.

## Database naming

Follow `docs/database-naming.md` when naming or renaming database tables, foreign keys, constraints, indexes, or sequences.

## API architecture

Follow `docs/api-architecture.md` when adding or changing database-backed API resources or nested collections.
