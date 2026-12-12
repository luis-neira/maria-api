# Testing standards

Use the `testing-changes` skill and its required background, `principal-engineering`, when writing or changing any kind of test.

Use the `tdd` skill when writing new tests of any kind.

Follow the project test-location and organization rules in `AGENTS.md` when skill guidance differs.

## Unit tests

Use the `writing-unit-tests` skill. Test a unit's public behavior, using real project-owned collaborators where practical and test doubles at external boundaries. Unit tests do not use real networks, filesystems, databases, clocks, or randomness.

Place unit tests under `test/unit/`, mirroring the source area they exercise. Run them with `npm run test:unit`.

## API integration tests

Use the `node` skill and follow its `rules/testing.md` guidance. Test HTTP behavior through Fastify, including feature routes and application-wide behavior. For database-backed endpoints, send requests with `app.inject()` and exercise the application code against a real test database using the schema defined by the checked-in SQL migrations. Each database-backed test file creates and cleans up its own database and sets up the records it needs, so it can run independently.

Applying the checked-in SQL migrations is part of fixture setup. The fixture may use the migration library or apply the SQL files directly in migration order. Either approach preserves API integration coverage if it produces the expected schema.

Place feature tests under `test/integration/features/`, mirroring the source area they exercise. `npm run test:integration` runs these feature tests. Application-wide HTTP behavior, such as error responses, CORS, security headers, and the OpenAPI document, is covered in `test/integration/app.test.ts`. `npm test`, `npm run test:watch`, and `npm run test:coverage` run the application-wide tests along with the unit and feature tests.

## Infrastructure tests

Use the `node` skill and follow its `rules/testing.md` guidance. Test server startup, the database plugin, the `/health` endpoint, and migration tooling with the resources those behaviors require.

Place infrastructure tests under `test/infrastructure/`. Run them with `npm run test:infra`, which includes the migration tests in `test/infrastructure/db/migrations/`. Those tests check the actual `npm run db:migrate` command against an isolated database. The first run checks that the command creates the schema and records the migrations. A second run checks that it preserves those records and existing data.
