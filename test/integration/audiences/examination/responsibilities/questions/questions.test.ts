import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("audiences/examination/responsibilities/questions/questions", () => {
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

		await db.exec("DELETE FROM audiences; DELETE FROM audience_categories");
		await db.exec("INSERT INTO audience_categories VALUES ('test', 'Test')");
		await db.exec(
			"INSERT INTO audiences VALUES ('with-exam', 'test', 'With exam'), ('other', 'test', 'Other'), ('without-exam', 'test', 'Without exam')",
		);
		await db.exec(
			"INSERT INTO audience_examinations (id, audience_key, title) OVERRIDING SYSTEM VALUE VALUES (123, 'with-exam', 'Test'), (124, 'other', 'Other')",
		);
		await db.exec(
			"INSERT INTO audience_examination_responsibilities (id, audience_examination_id, position, title) OVERRIDING SYSTEM VALUE VALUES (11, 123, 1, 'First'), (12, 123, 2, 'Empty'), (13, 124, 1, 'Other')",
		);
		await db.exec(
			"INSERT INTO audience_examination_responsibility_questions (id, audience_examination_responsibility_id, question_position, text) OVERRIDING SYSTEM VALUE VALUES (21, 11, 2, 'Second?'), (22, 11, 1, 'First?'), (23, 13, 1, 'Other?')",
		);
		app = buildApp({ databaseUrl: url });
	});

	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});

	it("a responsibility's questions are listed in position order with a link back to it", async () => {
		const responsibility =
			"/api/audiences/with-exam/examination/responsibilities/11";

		const response = await app.inject(`${responsibility}/questions`);

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), [
			{
				id: 22,
				audienceExaminationResponsibilityId: 11,
				questionPosition: 1,
				text: "First?",
				links: [{ rel: "responsibility", href: responsibility, action: "GET" }],
			},
			{
				id: 21,
				audienceExaminationResponsibilityId: 11,
				questionPosition: 2,
				text: "Second?",
				links: [{ rel: "responsibility", href: responsibility, action: "GET" }],
			},
		]);
	});

	it("an existing responsibility with no questions returns an empty array", async () => {
		const response = await app.inject(
			"/api/audiences/with-exam/examination/responsibilities/12/questions",
		);

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), []);
	});

	for (const { name, path } of [
		{
			name: "a missing audience",
			path: "/api/audiences/missing/examination/responsibilities/11/questions",
		},
		{
			name: "an audience without an examination",
			path: "/api/audiences/without-exam/examination/responsibilities/11/questions",
		},
		{
			name: "a missing responsibility",
			path: "/api/audiences/with-exam/examination/responsibilities/999/questions",
		},
		{
			name: "a responsibility belonging to another examination",
			path: "/api/audiences/other/examination/responsibilities/11/questions",
		},
	]) {
		it(`questions under ${name} return 404`, async () => {
			const response = await app.inject(path);

			assert.equal(response.statusCode, 404);
		});
	}
});
