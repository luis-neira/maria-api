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

The response is `{"data":{"status":"ok"}}`.

## API reference

### Configuration and diagnostics

- `.env` (committed) holds `DATABASE_URL` for the local database.
- `.env.local` (git-ignored) holds any local credentials. It overrides `.env` under `npm run dev`.
- In a deployment, set the variables in the environment and run `npm start`.
- `CORS_ALLOWED_ORIGINS` optionally lists browser origins separated by commas, for example `https://app.example.com,http://localhost:5173`. Entries must be exact serialized HTTP or HTTPS origins, without paths, trailing slashes, credentials, or wildcard hosts. Invalid entries fail startup. If unset or empty, no cross-origin browser access is allowed.

To explore the API with Swagger UI or inspect Fastify routes and plugins, start the API with the overview enabled:

```sh
FASTIFY_OVERVIEW=enabled npm run dev
```

Open [Swagger UI](http://localhost:3000/documentation/) or the [Fastify overview](http://localhost:3000/fastify-overview-ui/). If you set `PORT`, use that port instead. Both are disabled unless `FASTIFY_OVERVIEW` is exactly `enabled`, and neither requires authentication. The Fastify overview packages are development dependencies.

To print Fastify's route tree or plugin tree when the server starts, run one of:

```sh
FASTIFY_TREE=routes npm run dev
FASTIFY_TREE=plugins npm run dev
```

The output appears in the terminal after the server starts. Select one tree per run. This setting is independent of `FASTIFY_OVERVIEW`.

The CORS policy applies to `/api` and `/health`. It allows `GET` and `HEAD`, exposes `Allow` and `WWW-Authenticate`, and caches preflight responses for 600 seconds. Browser credentials such as cookies are not enabled. The API does not require authentication. CORS controls browser access and does not restrict other clients.

The API uses `@fastify/helmet` to add security headers to all responses, including errors and CORS preflights. Its Content Security Policy is `default-src 'none'; frame-ancestors 'none'`; the remaining Helmet defaults apply except for HSTS. HSTS is disabled until the deployment domain and HTTPS coverage are known, and can instead be configured at the HTTPS gateway. Review Helmet's defaults when upgrading it.
