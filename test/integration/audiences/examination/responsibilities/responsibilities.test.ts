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
			"INSERT INTO audience_examination_responsibilities (id, audience_examination_id, display_order, title) OVERRIDING SYSTEM VALUE VALUES (11, 123, 2, 'Second'), (12, 123, 1, 'First')",
		);
		app = buildApp({ databaseUrl: url });
	});

	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});

	const firstResponsibility = {
		id: 12,
		audienceExaminationId: 123,
		displayOrder: 1,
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
	};

	const secondResponsibility = {
		id: 11,
		audienceExaminationId: 123,
		displayOrder: 2,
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
	};

	it("responsibilities are listed in position order with navigation links", async () => {
		const response = await app.inject(
			"/api/audiences/with-exam/examination/responsibilities",
		);

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), [
			firstResponsibility,
			secondResponsibility,
		]);
	});

	for (const expected of [firstResponsibility, secondResponsibility]) {
		it(`responsibility ${expected.id} is retrieved by id with its navigation links`, async () => {
			const response = await app.inject(
				`/api/audiences/with-exam/examination/responsibilities/${expected.id}`,
			);

			assert.equal(response.statusCode, 200);
			assert.deepEqual(response.json(), expected);
		});
	}

	for (const { name, path } of [
		{
			name: "the responsibilities of a missing audience",
			path: "/api/audiences/missing/examination/responsibilities",
		},
		{
			name: "a responsibility of a missing audience",
			path: "/api/audiences/missing/examination/responsibilities/12",
		},
		{
			name: "the responsibilities of an audience without an examination",
			path: "/api/audiences/without-exam/examination/responsibilities",
		},
		{
			name: "a responsibility of an audience without an examination",
			path: "/api/audiences/without-exam/examination/responsibilities/12",
		},
		{
			name: "a missing responsibility",
			path: "/api/audiences/with-exam/examination/responsibilities/999",
		},
		{
			name: "a responsibility belonging to another audience's examination",
			path: "/api/audiences/empty/examination/responsibilities/12",
		},
	]) {
		it(`${name} returns 404`, async () => {
			const response = await app.inject(path);

			assert.equal(response.statusCode, 404);
		});
	}

	it("an examination without responsibilities returns an empty list", async () => {
		const response = await app.inject(
			"/api/audiences/empty/examination/responsibilities",
		);

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), []);
	});
});
