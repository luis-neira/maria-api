# maria-api

<div align="center">
<pre>
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣸⣄⣀⠀⠀⣀⣸⣄⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠟⠻⠁⠀⠀⠈⠟⠻⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⣀⣸⣄⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣸⣄⣀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠈⠟⠻⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠟⠻⠁⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⣀⣸⣄⣀⠀⠀⠀⠀⠀⠀⠀⣶⣶⣾⣷⣶⣶⠀⠀⠀⠀⠀⠀⠀⣀⣸⣄⣀⠀
⠀⠈⠟⠻⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠟⠻⠁⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣶⣦⡀⠀⢸⡇⠀⢀⣴⣶⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⠻⣷⡀⢸⡇⢀⣾⠟⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿⠀⠙⢿⣾⣷⡿⠋⠀⣿⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⣀⣸⣄⣀⠀⠀⠀⠀⠀⣿⠀⠀⠀⠻⠟⠀⠀⠀⣿⠀⠀⠀⠀⠀⣀⣸⣄⣀⠀
⠀⠈⠟⠻⠁⠀⠀⠀⠀⠛⠛⠛⠀⠀⠀⠀⠀⠀⠛⠛⠛⠀⠀⠀⠀⠈⠟⠻⠁⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⣀⣸⣄⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣸⣄⣀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠈⠟⠻⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠟⠻⠁⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣸⣄⣀⠀⠀⣀⣸⣄⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠟⠻⠁⠀⠀⠈⠟⠻⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀
</pre>
</div>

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
echo 'API_KEY=dev-key' > .env.local   # once; git-ignored
npm run dev

curl -H 'x-api-key: dev-key' localhost:3000/api/<resource>
```

## Scripts

See `scripts` in `package.json`.

## Configuration

- `.env` (committed) holds `DATABASE_URL` for the local database.
- `.env.local` (git-ignored) holds `API_KEY` and any real credentials. It overrides `.env` under `npm run dev`.
- In a deployment, set the variables in the environment and run `npm start`.
- `CORS_ALLOWED_ORIGINS` optionally lists browser origins separated by commas, for example `https://app.example.com,http://localhost:5173`. Entries must be exact serialized HTTP or HTTPS origins, without paths, trailing slashes, credentials, or wildcard hosts. Invalid entries fail startup. If unset or empty, no cross-origin browser access is allowed.

The CORS policy applies to `/api` and `/health`. It allows `GET` and `HEAD` and the `x-api-key` request header, exposes `Allow` and `WWW-Authenticate`, and caches preflight responses for 600 seconds. Browser credentials such as cookies are not enabled. Preflight requests do not need an API key; requests to `/api` still do. CORS is a browser access policy, not authentication: a key included in browser code is visible to its users.

The API uses `@fastify/helmet` to add security headers to all responses, including errors and CORS preflights. Its Content Security Policy is `default-src 'none'; frame-ancestors 'none'`; the remaining Helmet defaults apply except for HSTS. HSTS is disabled until the deployment domain and HTTPS coverage are known, and can instead be configured at the HTTPS gateway. Review Helmet's defaults when upgrading it.
