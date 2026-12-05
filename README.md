# maria-api

A small REST API proof of concept on Fastify, Kysely and [PGlite](https://pglite.dev) (Postgres in WebAssembly, so no database server to install).

## Requirements

- Node.js (version in `engines` in `package.json`)
- `psql` on your `PATH` (macOS: `brew install libpq`, then add `/opt/homebrew/opt/libpq/bin` to `PATH`)

## Getting started

```sh
npm install

# Terminal 1: leave running
npm run db:serve

# Terminal 2
npm run db:migrate
npm run db:seed
npm run dev

curl localhost:3000/api/<resource>
```

## Scripts

See `scripts` in `package.json`.

## Configuration

- `.env` (committed) holds `DATABASE_URL` for the local database.
- `.env.local` (git-ignored) holds any local credentials. It overrides `.env` under `npm run dev`.
- In a deployment, set the variables in the environment and run `npm start`.
- `CORS_ALLOWED_ORIGINS` optionally lists browser origins separated by commas, for example `https://app.example.com,http://localhost:5173`. Entries must be exact serialized HTTP or HTTPS origins, without paths, trailing slashes, credentials, or wildcard hosts. Invalid entries fail startup. If unset or empty, no cross-origin browser access is allowed.

To inspect Fastify routes and plugins, start the API with the overview enabled:

```sh
FASTIFY_OVERVIEW=enabled npm run dev
```

Open [http://localhost:3000/fastify-overview-ui/](http://localhost:3000/fastify-overview-ui/). If you set `PORT`, use that port instead. The overview is disabled unless `FASTIFY_OVERVIEW` is exactly `enabled`. Its packages are development dependencies, and the overview has no authentication.

To print Fastify's route tree or plugin tree when the server starts, run one of:

```sh
FASTIFY_TREE=routes npm run dev
FASTIFY_TREE=plugins npm run dev
```

The output appears in the terminal after the server starts. Select one tree per run. This setting is independent of `FASTIFY_OVERVIEW`.

The CORS policy applies to `/api` and `/health`. It allows `GET` and `HEAD`, exposes `Allow` and `WWW-Authenticate`, and caches preflight responses for 600 seconds. Browser credentials such as cookies are not enabled. The API does not require authentication. CORS controls browser access and does not restrict other clients.

The API uses `@fastify/helmet` to add security headers to all responses, including errors and CORS preflights. Its Content Security Policy is `default-src 'none'; frame-ancestors 'none'`; the remaining Helmet defaults apply except for HSTS. HSTS is disabled until the deployment domain and HTTPS coverage are known, and can instead be configured at the HTTPS gateway. Review Helmet's defaults when upgrading it.

## Church precept and Social Teaching responses

Successful JSON responses use a `data` field. A single resource is an object in `data`; a collection is an array in `data`. An empty collection is `{ "data": [] }`. The health endpoint returns `{ "data": { "status": "ok" } }`; health check consumers must read the status from `data`. The response contract reserves an optional `meta` object for future response-level information. Missing resources and invalid requests continue to return problem-details errors. HEAD responses have no body.

## Order of Penance responses

The Order of Penance form and its Prep question, Gospel saying, and Examination question endpoints return successful JSON responses in `data`. The form's links are in `data.links`; collections use arrays, including `[]` when empty. The response contract reserves an optional `meta` object for response-level information. Missing Gospel sayings and invalid requests continue to return problem-details errors, and HEAD responses have no body. Clients using the previous direct responses must read the `data` property.

## Social Teaching questions table rename

Migration `00021` renames `social_teaching_theme_questions` to `social_teaching_questions`. The old and new API versions require different table names, so stop API instances and other consumers before applying migrations, then deploy the matching API and seed together. The migration preserves rows and relationships. Take a database backup before deployment.

Migrations are forward-only. Rolling back the API requires a separate, reviewed forward migration that restores the previous table, constraint, index and sequence names, or restoring a coordinated database backup. Do not edit or remove applied migrations. Account for data written since the backup before restoring it.

## Commandment responses

Successful Commandment list, individual Commandment, and Examination question collection responses put their result in `data`. A list or question collection uses an array, including an empty array when there are no results. An individual Commandment uses an object. The contract allows an optional `meta` object. Errors continue to use problem details, and HEAD responses have no body.

This changes the previous response shape. Deploy the matching web client and API together, or route each client version to a compatible API version, so readers do not receive a shape their client cannot parse. Other API consumers must also migrate to `data` before switching traffic.
