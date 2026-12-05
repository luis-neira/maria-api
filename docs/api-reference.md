# API reference

## Configuration and diagnostics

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

## Responses

Successful JSON responses wrap their result in `data`: an object for a single resource or an array for a collection. Empty collections use `{"data":[]}`. An optional `meta` object is reserved for response-level information, and an optional `links` array sits alongside it. The health endpoint returns `{"data":{"status":"ok"}}`. Errors use problem details, and HEAD responses have no body. See the [response envelope decision](adr/0004-envelope-successful-json-responses.md) for background.
