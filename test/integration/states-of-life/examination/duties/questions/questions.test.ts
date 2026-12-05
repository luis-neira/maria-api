import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("states-of-life/examination/duties/questions/questions", () => {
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
			"INSERT INTO states_of_life VALUES ('with-exam', 'test', 'With exam'), ('other', 'test', 'Other'), ('without-exam', 'test', 'Without exam')",
		);
		await db.exec(
			"INSERT INTO state_of_life_examinations (id, state_of_life_key, title) OVERRIDING SYSTEM VALUE VALUES (123, 'with-exam', 'Test'), (124, 'other', 'Other')",
		);
		await db.exec(
			"INSERT INTO state_of_life_examination_duties (id, state_of_life_examination_id, display_order, title) OVERRIDING SYSTEM VALUE VALUES (11, 123, 1, 'First'), (12, 123, 2, 'Empty'), (13, 124, 1, 'Other')",
		);
		await db.exec(
			"INSERT INTO state_of_life_examination_questions (id, state_of_life_examination_duty_id, display_order, text) OVERRIDING SYSTEM VALUE VALUES (21, 11, 2, 'Second?'), (22, 11, 1, 'First?'), (23, 13, 1, 'Other?')",
		);
		app = buildApp({ databaseUrl: url, enableOverview: false });
	});

	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});

	it("a duty's questions are listed in position order", async () => {
		const duty = "/api/states-of-life/with-exam/examination/duties/11";

		const response = await app.inject(`${duty}/questions`);

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), {
			data: [
				{
					id: 22,
					stateOfLifeExaminationDutyId: 11,
					displayOrder: 1,
					text: "First?",
				},
				{
					id: 21,
					stateOfLifeExaminationDutyId: 11,
					displayOrder: 2,
					text: "Second?",
				},
			],
		});
	});

	it("an existing duty with no questions returns an empty array", async () => {
		const response = await app.inject(
			"/api/states-of-life/with-exam/examination/duties/12/questions",
		);

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), { data: [] });
	});

	for (const { name, path } of [
		{
			name: "a missing state of life",
			path: "/api/states-of-life/missing/examination/duties/11/questions",
		},
		{
			name: "a state of life without an examination",
			path: "/api/states-of-life/without-exam/examination/duties/11/questions",
		},
		{
			name: "a missing duty",
			path: "/api/states-of-life/with-exam/examination/duties/999/questions",
		},
		{
			name: "a duty belonging to another examination",
			path: "/api/states-of-life/other/examination/duties/11/questions",
		},
	]) {
		it(`questions under ${name} return 404`, async () => {
			const response = await app.inject(path);

			assert.equal(response.statusCode, 404);
		});
	}
});
