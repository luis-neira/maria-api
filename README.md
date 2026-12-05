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

For configuration, API responses and diagnostics, see [API reference](docs/api-reference.md). Other commands are listed in `package.json`.
