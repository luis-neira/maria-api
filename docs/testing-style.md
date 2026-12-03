# Testing style

These conventions apply when adding, moving, or changing tests and test helpers. Untouched tests do not require a separate reorganization.

## Test selection

Prefer the smallest set of tests that checks distinct, meaningful behavior and maintains the coverage thresholds configured in `package.json`. Avoid redundant tests when existing tests already check the same behavior. Preserve checks for behavior that coverage does not measure, including database migrations and the server entry point.

Apply this guidance when adding or changing tests. Perform broader test pruning when explicitly requested.

## Test locations

Keep unit tests under `test/unit` and integration tests under `test/integration`. Within each tree, mirror the directory structure of the source area the test primarily exercises. For example, tests for `src/commandments/questions/` belong under the corresponding `commandments/questions/` directory in the appropriate test tree. A test may cover multiple source files in that area.

Keep application-wide tests at the integration root when they primarily exercise a root-level application module, such as `src/app.ts`. Place database migration tests and their shared helpers under `test/integration/db/migrations/`.

Split tests covering distinct source areas into files in their respective directories when their primary areas can be separated.

## Database setup

Each database-backed integration test file sets up its own database and the records it needs. A file must be able to run independently of other test files and their execution order.

## Shared helpers

Place test helpers near the tests that share them. When tests across different areas need the same helper, use a common location accessible to those tests.
