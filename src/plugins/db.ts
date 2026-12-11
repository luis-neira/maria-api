import createDebug from "debug";
import fp from "fastify-plugin";
import { CamelCasePlugin, Kysely, PostgresDialect } from "kysely";
import { Pool, type PoolClient } from "pg";

import type { DB } from "#db/types.ts";

declare module "fastify" {
	interface FastifyInstance {
		db: Kysely<DB>;
		checkDatabaseHealth: () => Promise<boolean>;
	}
}

export interface DbOptions {
	connectionString: string;
	poolMax?: string;
	connectionTimeoutMs?: string;
	statementTimeoutMs?: string;
	queryTimeoutMs?: string;
}

const queryDebug = createDebug("maria:sql:query");
const errorDebug = createDebug("maria:sql:error");

const db = fp<DbOptions>(
	async (app, opts) => {
		if (
			typeof opts.connectionString !== "string" ||
			!opts.connectionString.trim()
		) {
			throw new Error("Database connectionString must be a non-empty string");
		}

		const queryString = opts.connectionString
			.split("?", 2)[1]
			?.split("#", 1)[0];
		const urlParameters = new URLSearchParams(queryString);

		if (
			urlParameters.has("statement_timeout") ||
			urlParameters.has("query_timeout")
		) {
			throw new Error(
				"Set database timeouts through DATABASE_STATEMENT_TIMEOUT_MS and DATABASE_QUERY_TIMEOUT_MS, not DATABASE_URL",
			);
		}

		const max = positiveInteger("DATABASE_POOL_MAX", opts.poolMax, 5);
		const connectionTimeoutMillis = positiveInteger(
			"DATABASE_CONNECTION_TIMEOUT_MS",
			opts.connectionTimeoutMs,
			1000,
		);
		const statementTimeout = positiveInteger(
			"DATABASE_STATEMENT_TIMEOUT_MS",
			opts.statementTimeoutMs,
			4000,
		);
		const queryTimeout = positiveInteger(
			"DATABASE_QUERY_TIMEOUT_MS",
			opts.queryTimeoutMs,
			5000,
		);

		if (statementTimeout >= queryTimeout) {
			throw new Error(
				"DATABASE_STATEMENT_TIMEOUT_MS must be less than DATABASE_QUERY_TIMEOUT_MS",
			);
		}

		const pool = new Pool({
			connectionString: opts.connectionString,
			max,
			connectionTimeoutMillis,
			statement_timeout: statementTimeout,
			query_timeout: queryTimeout,
		});
		pool.on("error", (err) =>
			app.log.error({ err }, "idle database client error"),
		);
		try {
			await pool.query("select 1"); // fail at boot, not on the first request

			let inFlight: Promise<boolean> | undefined;
			app.decorate("checkDatabaseHealth", () => {
				if (!inFlight) {
					inFlight = probePool(
						pool,
						(err) => app.log.error({ err }, "database health client error"),
						() => {
							inFlight = undefined;
						},
					);
				}

				return inFlight;
			});

			// CamelCasePlugin: display_order in SQL is displayOrder in TypeScript
			app.decorate(
				"db",
				new Kysely<DB>({
					dialect: new PostgresDialect({
						pool: {
							options: pool.options,
							async connect() {
								const client = await pool.connect();
								let discard = false;

								return new Proxy(client, {
									get(target, property) {
										if (property === "query") {
											return (...args: unknown[]) => {
												const result = Reflect.apply(
													target.query,
													target,
													args,
												);

												if (!(result instanceof Promise)) {
													return result;
												}

												return result.catch((err: unknown) => {
													if (
														err instanceof Error &&
														err.message === "Query read timeout"
													) {
														discard = true;
														void client
															.end()
															.catch((endErr) =>
																app.log.error(
																	{ err: endErr },
																	"failed to close timed-out database client",
																),
															);
													}

													throw err;
												});
											};
										}

										if (property === "release") {
											return (error?: boolean | Error) =>
												client.release(error || discard);
										}

										return Reflect.get(target, property, target);
									},
								});
							},
							async end() {
								await pool.end();
							},
						},
					}),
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

async function probePool(
	pool: Pool,
	onError: (err: Error) => void,
	onSettled: () => void,
): Promise<boolean> {
	let expired = false;
	let client: PoolClient | undefined;
	let timer: ReturnType<typeof setTimeout> | undefined;

	const probe = (async () => {
		try {
			client = await pool.connect();

			if (expired) {
				client.release();
				client = undefined;

				return false;
			}

			client.on("error", onError);
			await client.query("SELECT 1");
			client?.removeListener("error", onError);
			client?.release();
			client = undefined;

			return true;
		} catch {
			client?.release(true);
			client = undefined;

			return false;
		}
	})().finally(onSettled);

	const deadline = new Promise<false>((resolve) => {
		timer = setTimeout(() => {
			expired = true;
			client?.release(true);
			client = undefined;
			resolve(false);
		}, 1000);
	});

	try {
		return await Promise.race([probe, deadline]);
	} finally {
		clearTimeout(timer);
	}
}

function positiveInteger(
	name: string,
	value: string | undefined,
	fallback: number,
): number {
	if (value === undefined) {
		return fallback;
	}

	if (
		!/^[1-9]\d*$/.test(value) ||
		!Number.isSafeInteger(Number(value)) ||
		Number(value) > 2147483647
	) {
		throw new Error(
			`${name} must be a positive integer no greater than 2147483647`,
		);
	}

	return Number(value);
}
