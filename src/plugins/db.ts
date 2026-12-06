import createDebug from "debug";
import fp from "fastify-plugin";
import { CamelCasePlugin, Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";

import type { DB } from "#db/types.ts";

declare module "fastify" {
	interface FastifyInstance {
		db: Kysely<DB>;
	}
}

export interface DbOptions {
	connectionString: string;
}

const queryDebug = createDebug("maria:sql:query");
const errorDebug = createDebug("maria:sql:error");

const db = fp<DbOptions>(
	async (app, opts) => {
		const pool = new Pool({ connectionString: opts.connectionString });
		try {
			await pool.query("select 1"); // fail at boot, not on the first request

			// CamelCasePlugin: display_order in SQL is displayOrder in TypeScript
			app.decorate(
				"db",
				new Kysely<DB>({
					dialect: new PostgresDialect({ pool }),
					plugins: [new CamelCasePlugin()],
					log(event) {
						if (event.level === "error") {
							errorDebug("Query failed: %O", {
								durationMs: event.queryDurationMillis,
								error: event.error,
								sql: event.query.sql,
								params: event.query.parameters,
							});
						} else {
							// `'query'`
							queryDebug("Query executed: %O", {
								durationMs: event.queryDurationMillis,
								sql: event.query.sql,
								params: event.query.parameters,
							});
						}
					},
				}),
			);

			// End the pool directly because boot can open connections before Kysely runs a query.
			app.addHook("onClose", async () => {
				await pool.end();
			});
		} catch (err) {
			try {
				await pool.end();
			} catch (cleanupErr) {
				app.log.error(
					{ err: cleanupErr },
					"failed to close database pool after boot error",
				);
			}

			throw err;
		}
	},
	{ name: "db" },
);

export default db;
