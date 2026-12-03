import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("audiences/audiences", () => {
	const db = new PGlite();
	// The default limit of one connection races the app's pool against the
	// closing migration connection and rejects concurrent pool connections.
	const server = new PGLiteSocketServer({ db, port: 0, maxConnections: 20 });
	let app: ReturnType<typeof buildApp>;
	before(async () => {
		await server.start();
		const url = `postgres://postgres@${server.getServerConn()}/postgres?sslmode=disable`;
		const connection = connect({ connectionString: url, bigIntMode: "number" });

		try {
			await applyMigrations({
				connection,
				migrationsDirectory: "db/migrations",
			});
		} finally {
			await connection.dispose();
		}

		await db.exec("DELETE FROM audiences");
		await db.exec("DELETE FROM audience_categories");
		await db.exec(
			"INSERT INTO audience_categories VALUES ('z', 'Zeta'), ('a', 'Alpha'), ('empty', 'Empty')",
		);
		await db.exec(
			"INSERT INTO audiences VALUES ('z-person', 'a', 'Z Person'), ('a-person', 'a', 'A Person'), ('other', 'z', 'Other')",
		);
		await db.exec(
			"INSERT INTO audience_examinations (audience_key, title) VALUES ('a-person', 'Examination')",
		);
		app = buildApp({ databaseUrl: url });
	});
	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});
	it("all audiences are ordered by title", async () => {
		const response = await app.inject("/api/audiences");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(
			response.json().map((audience: { key: string }) => audience.key),
			["a-person", "other", "z-person"],
		);
		assert.deepEqual(
			response.json()[0],
			(await app.inject("/api/audiences/a-person")).json(),
		);
	});

	it("a missing audience returns 404", async () => {
		assert.equal((await app.inject("/api/audiences/missing")).statusCode, 404);
	});
});
