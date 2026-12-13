# maria-api

A REST API for Catholic examinations of conscience. It uses Fastify, Kysely and [PGlite](https://pglite.dev). PGlite runs Postgres locally without a separate database server.

## Requirements

- Node.js 22.23.0 or later
- `psql` on your `PATH`. On macOS, you can install `libpq` with Homebrew and add `/opt/homebrew/opt/libpq/bin` to `PATH`.

## Run locally

Install dependencies and start the database:

```sh
npm install
npm run db:serve
```

Keep the database running. In another terminal, apply the migrations, load the seed data and start the API:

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

- `npm test` runs unit, feature and application-wide HTTP tests. Use `npm run test:watch` to rerun them on changes or `npm run test:coverage` to check coverage.
- `npm run test:integration` runs the feature route tests.
- `npm run test:infra` runs the server startup, database plugin, `/health` and migration command tests. The migration test also checks that running migrations a second time preserves migration records and data.

Tests start and clean up their own databases. Run them after installing dependencies.

## Response formats

Successful API resource responses use `application/json`. Errors use `application/problem+json`. The API returns these formats regardless of the `Accept` header.

## Architecture

Each resource under `src/features/` is organized into vertical slices, one per API operation. A slice brings together its HTTP route, service and database access. States of life keeps each operation in one file. Church precepts gives each operation a directory with separate route, service and DAO files. [States of life example](src/features/states-of-life/examination/duties/list.ts), [Church precepts example](src/features/church-precepts/list/).

Fastify discovers the top-level resource plugins under `/api/<resource>`. Each parent plugin mounts its slices and nested route groups with `app.register`. `buildApp()` wires the services and DAOs. [API architecture reference](docs/references/api-architecture.md), [architecture decision records](docs/adr/).

## Configuration

The committed `.env` file contains `DATABASE_URL` for the local database. Put local credentials in `.env.local`, which Git ignores. When you run `npm run dev`, values in `.env.local` override `.env`.

For a deployment, set the variables in the environment and run `npm start`.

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

Database settings must be positive integers. Set timeouts with the variables above. The API rejects `statement_timeout` and `query_timeout` in `DATABASE_URL`. The statement timeout must be shorter than the query deadline.

Connection acquisition and query deadlines apply in sequence, so an operation can take roughly their combined duration. When a client query reaches its deadline, the API discards the connection. A responsive PostgreSQL server also stops statements at its statement timeout. `/health` has a separate one-second response deadline.

Set `HOST=0.0.0.0` to listen on all IPv4 interfaces when running behind a container network or load balancer. This exposes all endpoints, including `/health`, to clients that can reach the server. Invalid or unavailable listen addresses fail startup.

To size `DATABASE_POOL_MAX`, multiply it by the maximum number of API instances, including extra instances during scaling or deployments. Leave enough database connections for migrations, administration and other clients. The local database allows 10 connections. The default pool of 5 applies to each API instance.

## Security

The API does not require authentication.

### CORS

To allow cross-origin browser access, set `CORS_ALLOWED_ORIGINS` to a comma-separated list such as `https://app.example.com,http://localhost:5173`. Each entry must be an exact serialized HTTP or HTTPS origin, without a path, trailing slash, credentials or wildcard host. Invalid entries prevent startup. If the variable is unset or empty, the API allows no cross-origin browser access.

The CORS policy applies to `/api` and `/health`. It allows `GET` and `HEAD`, exposes `Allow` and `WWW-Authenticate`, and caches preflight responses for 600 seconds. Browser credentials such as cookies are not enabled. CORS controls browser access and does not restrict other clients.

### Security headers

The API uses `@fastify/helmet` to add security headers to all responses, including errors and CORS preflights. Its Content Security Policy is `default-src 'none'; frame-ancestors 'none'`, except that CSP is disabled on the Swagger UI and Fastify overview routes when enabled. The remaining Helmet defaults apply except for HSTS. HSTS is disabled until the deployment domain and HTTPS coverage are known, and can instead be configured at the HTTPS gateway. Review Helmet's defaults when upgrading it.

## Diagnostics

### Swagger UI and Fastify overview

To open Swagger UI and inspect Fastify routes and plugins, start the API with:

```sh
API_OVERVIEW=* npm run dev
```

Set `API_OVERVIEW=swagger` for [Swagger UI](http://localhost:3000/api/documentation/), `API_OVERVIEW=fastify` for the [Fastify overview](http://localhost:3000/fastify-overview-ui/), or `API_OVERVIEW=swagger,fastify` for both. Separate selectors with commas or whitespace. `API_OVERVIEW=*` enables all overview features, and `*` must appear alone. Unset or empty values disable both. Unknown selectors prevent startup; the former value `enabled` is no longer supported.

The former variable `FASTIFY_OVERVIEW` is ignored. Replace it with `API_OVERVIEW` in existing configurations.

If you set `PORT`, use that port in the URLs. The server logs enabled URLs after startup. Neither UI requires authentication. The overview features also work with `npm start`, and enabling a UI exposes it to clients that can reach the server.

### Route and plugin trees

To print Fastify's route tree or plugin tree at startup, run one of:

```sh
FASTIFY_TREE=routes npm run dev
FASTIFY_TREE=plugins npm run dev
```

The tree appears in the terminal after the server starts. Select one tree per run. This setting is independent of `API_OVERVIEW`. Nonempty values other than `routes` or `plugins` prevent startup.

### Database query logs

To log database queries, set `DEBUG` when starting the API with `npm run dev` or `npm run dev:watch`:

```sh
DEBUG=maria:sql:* npm run dev
```

`maria:sql:query` logs each query's SQL, parameter values and duration. `maria:sql:error` logs failed queries and their errors. Set one namespace to see only its logs. Query logs include parameter values, so leave `DEBUG` unset outside local development.
