import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("states-of-life/states-of-life", () => {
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

		await db.exec("DELETE FROM states_of_life");
		await db.exec("DELETE FROM state_of_life_categories");
		await db.exec(
			"INSERT INTO state_of_life_categories VALUES ('z', 'Zeta'), ('a', 'Alpha')",
		);
		// Inserted out of title order; only a-person has an examination.
		await db.exec(
			"INSERT INTO states_of_life VALUES ('z-person', 'a', 'Z Person'), ('a-person', 'a', 'A Person'), ('other', 'z', 'Other')",
		);
		await db.exec(
			"INSERT INTO state_of_life_examinations (state_of_life_key, title) VALUES ('a-person', 'Examination')",
		);
		app = buildApp({ databaseUrl: url, enableOverview: false });
	});

	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});

	it("all states of life are listed in title order", async () => {
		const response = await app.inject("/api/states-of-life");

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), {
			data: [
				{
					key: "a-person",
					stateOfLifeCategoryKey: "a",
					title: "A Person",
				},
				{
					key: "other",
					stateOfLifeCategoryKey: "z",
					title: "Other",
				},
				{
					key: "z-person",
					stateOfLifeCategoryKey: "a",
					title: "Z Person",
				},
			],
		});
	});

	it("a missing state of life returns 404", async () => {
		const response = await app.inject("/api/states-of-life/missing");

		assert.equal(response.statusCode, 404);
	});

	it("the old audiences route is unavailable", async () => {
		const response = await app.inject("/api/audiences");

		assert.equal(response.statusCode, 404);
	});
});
