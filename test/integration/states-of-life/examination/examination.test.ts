import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("states-of-life/examination/examination", () => {
	const db = new PGlite();
	// The default limit of one connection races the app's pool against the
	// closing migration connection and rejects concurrent pool connections.
	const server = new PGLiteSocketServer({ db, port: 0, maxConnections: 20 });
	let app: ReturnType<typeof buildApp>;

	const stateOfLifeWithExamination = {
		key: "with-exam",
		stateOfLifeCategoryKey: "test",
		title: "With exam",
	};

	const stateOfLifeWithoutExamination = {
		key: "without-exam",
		stateOfLifeCategoryKey: "test",
		title: "Without exam",
	};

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

		await db.exec(
			"DELETE FROM states_of_life; DELETE FROM state_of_life_categories",
		);
		await db.exec(
			"INSERT INTO state_of_life_categories VALUES ('test', 'Test')",
		);
		await db.exec(
			"INSERT INTO states_of_life VALUES ('with-exam', 'test', 'With exam'), ('without-exam', 'test', 'Without exam')",
		);
		await db.exec(
			"INSERT INTO state_of_life_examinations (id, state_of_life_key, title) OVERRIDING SYSTEM VALUE VALUES (123, 'with-exam', 'Test examination')",
		);
		app = buildApp({ databaseUrl: url, enableOverview: false });
	});

	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});

	it("a state of life examination exposes its fields", async () => {
		const response = await app.inject(
			"/api/states-of-life/with-exam/examination",
		);
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), {
			data: {
				id: 123,
				stateOfLifeKey: "with-exam",
				title: "Test examination",
			},
		});
	});

	it("the state of life list includes states of life with and without examinations", async () => {
		const list = await app.inject("/api/states-of-life");
		assert.equal(list.statusCode, 200);
		assert.deepEqual(list.json(), {
			data: [stateOfLifeWithExamination, stateOfLifeWithoutExamination],
		});
	});

	it("a state of life with an examination is retrieved by key", async () => {
		const response = await app.inject("/api/states-of-life/with-exam");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), { data: stateOfLifeWithExamination });
	});

	it("a state of life without an examination is retrieved by key", async () => {
		const response = await app.inject("/api/states-of-life/without-exam");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), { data: stateOfLifeWithoutExamination });
	});

	for (const key of ["missing", "without-exam"]) {
		it(`GET /api/states-of-life/${key}/examination returns 404`, async () => {
			const response = await app.inject(
				`/api/states-of-life/${key}/examination`,
			);

			assert.equal(response.statusCode, 404);
		});
	}
});
