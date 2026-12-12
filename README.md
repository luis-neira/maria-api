# maria-api

A REST API for an examination of conscience. It uses Fastify, Kysely and [PGlite](https://pglite.dev), which runs Postgres without a separate database server.

## Requirements

- Node.js (see `engines` in `package.json`)
- `psql` on your `PATH` (on macOS, install `libpq` with Homebrew and add `/opt/homebrew/opt/libpq/bin` to `PATH`)

## Run locally

Install dependencies and start the database:

```sh
npm install
npm run db:serve
```

Leave the database running. In another terminal, apply migrations, seed the database and start the API:

```sh
npm run db:migrate
npm run db:seed
npm run dev
```

Check that the API is running:

```sh
curl http://localhost:3000/health
```

The response is `{"status":"pass","checks":{"database":{"status":"pass"}}}`.

## Run tests

- `npm run test:integration` runs tests for the routes in `src/features/`.
- `npm run test:infra` runs the server startup, database plugin, `/health`, and migration command tests.
- The infrastructure suite includes the migration command test. It tests `npm run db:migrate` on a fresh database and checks that a second run preserves the migration records and data.
- `npm test`, `npm run test:watch`, and `npm run test:coverage` run the unit, feature, and application-wide HTTP tests.

Tests start and clean up their own databases. Run them after installing dependencies.

## Response formats

API resource responses use `application/json` for successful responses and `application/problem+json` for errors. The API does not negotiate response formats using the `Accept` header; it returns these formats even when a client requests a different one.

## Architecture

The [API architecture reference](docs/references/api-architecture.md) explains how routes, services, and database access fit together, with an example resource. The [architecture decision records](docs/adr/) describe decisions about service wiring, data modeling, and responses.

## Configuration

- `.env` (committed) holds `DATABASE_URL` for the local database.
- `.env.local` (git-ignored) holds any local credentials. It overrides `.env` under `npm run dev`.
- In a deployment, set the variables in the environment and run `npm start`.

| Variable                         | Purpose                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------ |
| `DATABASE_URL`                   | Postgres connection string. Required.                                                      |
| `PORT`                           | Port the API listens on, from `1` to `65535`. Defaults to `3000`.                          |
| `HOST`                           | Listen hostname or IP address without whitespace. Defaults to `localhost`.                 |
| `DATABASE_POOL_MAX`              | Maximum database connections per API instance. Defaults to `5`.                            |
| `DATABASE_CONNECTION_TIMEOUT_MS` | Connection establishment and pool acquisition timeout in milliseconds. Defaults to `1000`. |
| `DATABASE_STATEMENT_TIMEOUT_MS`  | PostgreSQL statement timeout in milliseconds. Defaults to `4000`.                          |
| `DATABASE_QUERY_TIMEOUT_MS`      | Client query deadline in milliseconds. Defaults to `5000`.                                 |
| `CORS_ALLOWED_ORIGINS`           | Browser origins allowed cross-origin access. See [CORS](#cors).                            |
| `API_OVERVIEW`                   | See [Swagger UI and Fastify overview](#swagger-ui-and-fastify-overview).                   |
| `FASTIFY_TREE`                   | See [Route and plugin trees](#route-and-plugin-trees).                                     |
| `DEBUG`                          | See [Database query logs](#database-query-logs).                                           |

Database settings must be positive integers. Set timeouts with the variables above; `statement_timeout` and `query_timeout` are rejected in `DATABASE_URL`. The statement timeout must be shorter than the query deadline. Acquisition and query deadlines apply in sequence, so a database operation may take up to roughly their combined duration. A client query deadline discards the connection; a responsive PostgreSQL server also stops statements at its statement timeout. `/health` has a separate one-second response deadline.

Set `HOST=0.0.0.0` to listen on all IPv4 interfaces when running behind a container network or load balancer. This exposes all endpoints, including `/health`, to clients that can reach the server. Invalid or unavailable listen addresses fail startup.

Size `DATABASE_POOL_MAX` for the deployment: multiply it by the maximum number of API instances, including instances present during scaling or deployments, and leave enough database connections for migrations, administration, and other clients. The local database allows 10 connections; the default pool of 5 is per API instance, not a deployment-wide limit.

## Security

The API does not require authentication.

### CORS

`CORS_ALLOWED_ORIGINS` optionally lists browser origins separated by commas, for example `https://app.example.com,http://localhost:5173`. Entries must be exact serialized HTTP or HTTPS origins, without paths, trailing slashes, credentials, or wildcard hosts. Invalid entries fail startup. If unset or empty, no cross-origin browser access is allowed.

The CORS policy applies to `/api` and `/health`. It allows `GET` and `HEAD`, exposes `Allow` and `WWW-Authenticate`, and caches preflight responses for 600 seconds. Browser credentials such as cookies are not enabled. CORS controls browser access and does not restrict other clients.

### Security headers

The API uses `@fastify/helmet` to add security headers to all responses, including errors and CORS preflights. Its Content Security Policy is `default-src 'none'; frame-ancestors 'none'`, except that CSP is disabled on the Swagger UI and Fastify overview routes when enabled. The remaining Helmet defaults apply except for HSTS. HSTS is disabled until the deployment domain and HTTPS coverage are known, and can instead be configured at the HTTPS gateway. Review Helmet's defaults when upgrading it.

## Diagnostics

### Swagger UI and Fastify overview

To explore the API with Swagger UI or inspect Fastify routes and plugins, select the overview features when starting the API:

```sh
API_OVERVIEW=* npm run dev
```

Set `API_OVERVIEW=swagger` for [Swagger UI](http://localhost:3000/api/documentation/), `API_OVERVIEW=fastify` for the [Fastify overview](http://localhost:3000/fastify-overview-ui/), or `API_OVERVIEW=swagger,fastify` for both. Selectors can be separated by commas or whitespace. `API_OVERVIEW=*` enables all overview features; `*` must appear alone. Unset or empty values disable both, and unknown selectors fail startup. The former value `enabled` is no longer supported.

The former variable `FASTIFY_OVERVIEW` is ignored. Replace it with `API_OVERVIEW` in existing configurations.

If you set `PORT`, use that port in the URLs instead. Enabled URLs are logged after startup. Neither UI requires authentication. Overview features are also available in deployments started with `npm start`; enabling a UI exposes it to clients that can reach the server.

### Route and plugin trees

To print Fastify's route tree or plugin tree when the server starts, run one of:

```sh
FASTIFY_TREE=routes npm run dev
FASTIFY_TREE=plugins npm run dev
```

The output appears in the terminal after the server starts. Select one tree per run. This setting is independent of `API_OVERVIEW`. Nonempty values other than `routes` or `plugins` fail startup.

### Database query logs

To log database queries, set `DEBUG` when starting the API with `npm run dev` or `npm run dev:watch`:

```sh
DEBUG=maria:sql:* npm run dev
```

`maria:sql:query` logs each query's SQL, parameter values and duration. `maria:sql:error` logs failed queries with their error. Set a single namespace to see only that log. Because query logs include parameter values, leave `DEBUG` unset outside local development.
