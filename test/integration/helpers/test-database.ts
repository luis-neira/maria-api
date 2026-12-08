import { readFile } from "node:fs/promises";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

export type TestDatabase = {
	databaseUrl: string;
	pglite: PGlite;
	activeConnections(): number;
	stop(): Promise<void>;
};

// A real Postgres (compiled to WASM) in this process, reached over a socket by pg.
// Port 0: the OS picks a free port, so it never clashes with `npm run db:serve`.
// Each caller gets its own database, so test files run independently.
export async function startTestDatabase(
	options: { seed?: boolean } = {},
): Promise<TestDatabase> {
	const pglite = new PGlite();
	const server = new PGLiteSocketServer({
		db: pglite,
		port: 0,
		maxConnections: 20,
	});
	await server.start();
	const databaseUrl = `postgres://postgres@${server.getServerConn()}/postgres?sslmode=disable`;

	// The same tool and files as `npm run db:migrate`
	const connection = connect({
		connectionString: databaseUrl,
		bigIntMode: "number",
	});
	await applyMigrations({ connection, migrationsDirectory: "db/migrations" });
	await connection.dispose();

	if (options.seed) {
		await pglite.exec(await readFile("db/seed.sql", "utf8"));
	}

	return {
		databaseUrl,
		pglite,
		activeConnections: () => server.getStats().activeConnections,
		async stop() {
			await server.stop();
			await pglite.close();
		},
	};
}
