# Testing standards

## API integration tests

`npm run test:integration` runs the tests in `test/integration/features/`. They verify that the API routes in `src/features/` work against the schema defined by the checked-in SQL migrations. For database-backed endpoints, send requests through Fastify with `app.inject()` and exercise the application code against a real test database. Each database-backed test file creates and cleans up its own database and sets up the records it needs, so it can run independently.

Applying the checked-in SQL migrations is part of fixture setup. The fixture may use the migration library or apply the SQL files directly in migration order. Either approach preserves API integration coverage if it produces the expected schema.

Application-wide HTTP behavior, such as error responses, CORS, security headers, and the OpenAPI document, is covered in `test/integration/app.test.ts`. `npm test`, `npm run test:watch`, and `npm run test:coverage` run these tests along with the unit and feature tests.

## Infrastructure tests

`npm run test:infrastructure` runs the tests in `test/infrastructure/`. They cover server startup, the database plugin, the `/health` endpoint, and the migration command.

`npm run test:migrations` runs the tests in `test/infrastructure/db/migrations/`. They check the actual `npm run db:migrate` command against an isolated database. The first run checks that the command creates the schema and records the migrations. A second run checks that it preserves those records and existing data.
