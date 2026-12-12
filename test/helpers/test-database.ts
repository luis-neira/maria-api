import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

export type TestDatabase = {
	databaseUrl: string;
	pglite: PGlite;
	/** Releases the socket listener and the in-process database. */
	stop(): Promise<void>;
};

/**
 * Starts a fresh PGlite database, applies the project migrations, and exposes it
 * to pg on a port chosen by the OS. Each call gets its own database.
 *
 * @param options.seed Loads db/seed.sql after the migrations when true.
 */
export async function startTestDatabase(
	options: { seed?: boolean } = {},
): Promise<TestDatabase> {
	const database = await startEmptyTestDatabase();

	try {
		const connection = connect({
			connectionString: database.databaseUrl,
			bigIntMode: "number",
		});
		try {
			await applyMigrations({
				connection,
				migrationsDirectory: fileURLToPath(
					new URL("../../db/migrations/", import.meta.url),
				),
			});
		} finally {
			await connection.dispose();
		}

		if (options.seed) {
			const seed = new URL("../../db/seed.sql", import.meta.url);
			await database.pglite.exec(await readFile(seed, "utf8"));
		}

		return database;
	} catch (error) {
		await database.stop();
		throw error;
	}
}

export async function startEmptyTestDatabase(): Promise<TestDatabase> {
	const pglite = new PGlite();
	const server = new PGLiteSocketServer({
		db: pglite,
		port: 0,
		maxConnections: 20,
	});
	async function stop() {
		try {
			await server.stop();
		} finally {
			await pglite.close();
		}
	}

	try {
		await server.start();
		const databaseUrl = `postgres://postgres@${server.getServerConn()}/postgres?sslmode=disable`;

		return { databaseUrl, pglite, stop };
	} catch (error) {
		await stop();
		throw error;
	}
}
