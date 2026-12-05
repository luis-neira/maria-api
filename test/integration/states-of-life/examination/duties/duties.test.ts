import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("states-of-life/examination/duties/duties", () => {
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

		await db.exec(
			"DELETE FROM states_of_life; DELETE FROM state_of_life_categories",
		);
		await db.exec(
			"INSERT INTO state_of_life_categories VALUES ('test', 'Test')",
		);
		await db.exec(
			"INSERT INTO states_of_life VALUES ('with-exam', 'test', 'With exam'), ('without-exam', 'test', 'Without exam'), ('empty', 'test', 'Empty')",
		);
		await db.exec(
			"INSERT INTO state_of_life_examinations (id, state_of_life_key, title) OVERRIDING SYSTEM VALUE VALUES (123, 'with-exam', 'Test examination'), (124, 'empty', 'Empty examination')",
		);
		await db.exec(
			"INSERT INTO state_of_life_examination_duties (id, state_of_life_examination_id, display_order, title) OVERRIDING SYSTEM VALUE VALUES (11, 123, 2, 'Second'), (12, 123, 1, 'First')",
		);
		app = buildApp({ databaseUrl: url, enableOverview: false });
	});

	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});

	const firstDuty = {
		id: 12,
		stateOfLifeExaminationId: 123,
		displayOrder: 1,
		title: "First",
	};

	const secondDuty = {
		id: 11,
		stateOfLifeExaminationId: 123,
		displayOrder: 2,
		title: "Second",
	};

	it("duties are listed in position order", async () => {
		const response = await app.inject(
			"/api/states-of-life/with-exam/examination/duties",
		);

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), { data: [firstDuty, secondDuty] });
	});

	for (const expected of [firstDuty, secondDuty]) {
		it(`duty ${expected.id} is retrieved by id`, async () => {
			const response = await app.inject(
				`/api/states-of-life/with-exam/examination/duties/${expected.id}`,
			);

			assert.equal(response.statusCode, 200);
			assert.deepEqual(response.json(), { data: expected });
		});
	}

	for (const { name, path } of [
		{
			name: "the duties of a missing state of life",
			path: "/api/states-of-life/missing/examination/duties",
		},
		{
			name: "a duty of a missing state of life",
			path: "/api/states-of-life/missing/examination/duties/12",
		},
		{
			name: "the duties of a state of life without an examination",
			path: "/api/states-of-life/without-exam/examination/duties",
		},
		{
			name: "a duty of a state of life without an examination",
			path: "/api/states-of-life/without-exam/examination/duties/12",
		},
		{
			name: "a missing duty",
			path: "/api/states-of-life/with-exam/examination/duties/999",
		},
		{
			name: "a duty belonging to another state of life's examination",
			path: "/api/states-of-life/empty/examination/duties/12",
		},
	]) {
		it(`${name} returns 404`, async () => {
			const response = await app.inject(path);

			assert.equal(response.statusCode, 404);
		});
	}

	it("an examination without duties returns an empty list", async () => {
		const response = await app.inject(
			"/api/states-of-life/empty/examination/duties",
		);

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), { data: [] });
	});
});
