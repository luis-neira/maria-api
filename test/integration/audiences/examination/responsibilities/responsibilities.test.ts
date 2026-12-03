import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("audiences/examination/responsibilities/responsibilities", () => {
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
			"INSERT INTO audiences VALUES ('with-exam', 'test', 'With exam'), ('without-exam', 'test', 'Without exam'), ('empty', 'test', 'Empty')",
		);
		await db.exec(
			"INSERT INTO audience_examinations (id, audience_key, title) OVERRIDING SYSTEM VALUE VALUES (123, 'with-exam', 'Test examination'), (124, 'empty', 'Empty examination')",
		);
		await db.exec(
			"INSERT INTO audience_examination_responsibilities (id, audience_examination_id, position, title) OVERRIDING SYSTEM VALUE VALUES (11, 123, 2, 'Second'), (12, 123, 1, 'First')",
		);
		app = buildApp({ databaseUrl: url });
	});

	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});

	it("responsibilities are ordered and expose navigation links", async () => {
		const response = await app.inject(
			"/api/audiences/with-exam/examination/responsibilities",
		);
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), [
			{
				id: 12,
				audienceExaminationId: 123,
				position: 1,
				title: "First",
				links: [
					{
						rel: "self",
						href: "/api/audiences/with-exam/examination/responsibilities/12",
						action: "GET",
					},
					{
						rel: "examination",
						href: "/api/audiences/with-exam/examination",
						action: "GET",
					},
					{
						rel: "questions",
						href: "/api/audiences/with-exam/examination/responsibilities/12/questions",
						action: "GET",
					},
				],
			},
			{
				id: 11,
				audienceExaminationId: 123,
				position: 2,
				title: "Second",
				links: [
					{
						rel: "self",
						href: "/api/audiences/with-exam/examination/responsibilities/11",
						action: "GET",
					},
					{
						rel: "examination",
						href: "/api/audiences/with-exam/examination",
						action: "GET",
					},
					{
						rel: "questions",
						href: "/api/audiences/with-exam/examination/responsibilities/11/questions",
						action: "GET",
					},
				],
			},
		]);
	});

	for (const { position, id } of [
		{ position: 0, id: 12 },
		{ position: 1, id: 11 },
	]) {
		it(`responsibility ${id} detail matches its list item and links back to its examination`, async () => {
			const list = await app.inject(
				"/api/audiences/with-exam/examination/responsibilities",
			);
			assert.equal(list.statusCode, 200);
			const item = list.json()[position];
			assert.equal(item.id, id);
			const response = await app.inject(item.links[0].href);
			assert.equal(response.statusCode, 200);
			assert.deepEqual(response.json(), item);
			assert.equal((await app.inject(item.links[1].href)).json().id, 123);
		});
	}

	it("missing parents and responsibilities return 404, while an empty examination returns an empty list", async () => {
		for (const key of ["missing", "without-exam"]) {
			for (const suffix of ["", "/12"]) {
				assert.equal(
					(
						await app.inject(
							`/api/audiences/${key}/examination/responsibilities${suffix}`,
						)
					).statusCode,
					404,
				);
			}
		}

		assert.equal(
			(
				await app.inject(
					"/api/audiences/with-exam/examination/responsibilities/999",
				)
			).statusCode,
			404,
		);
		assert.equal(
			(await app.inject("/api/audiences/empty/examination/responsibilities/12"))
				.statusCode,
			404,
		);
		const empty = await app.inject(
			"/api/audiences/empty/examination/responsibilities",
		);
		assert.equal(empty.statusCode, 200);
		assert.deepEqual(empty.json(), []);
	});
});
