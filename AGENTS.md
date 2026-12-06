## Coding style

Follow `CODING_STANDARDS.md` when adding or changing code.

## Testing

Follow `docs/references/writing-good-tests.md` when adding, moving, or changing tests, mocks, or test helpers.

### Test locations

Keep unit tests under `test/unit` and integration tests under `test/integration`. Within each tree, mirror the directory structure of the source area the test primarily exercises. For example, tests for `src/commandments/questions/` belong under the corresponding `commandments/questions/` directory in the appropriate test tree. A test may cover multiple source files in that area.

Keep application-wide tests at the integration root when they primarily exercise a root-level application module, such as `src/app.ts`. Place database migration tests and their shared helpers under `test/integration/db/migrations/`.

Split tests covering distinct source areas into files in their respective directories when their primary areas can be separated.

### Database setup

Each database-backed integration test file sets up its own database and the records it needs. A file must be able to run independently of other test files and their execution order.

## Database naming

Follow `docs/references/database-naming.md` when naming or renaming database tables, foreign keys, constraints, indexes, or sequences.

## API architecture

Follow `docs/references/api-architecture.md` when adding or changing database-backed API resources or nested collections.
