import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("audiences/examination/examination", () => {
	const db = new PGlite();
	// The default limit of one connection races the app's pool against the
	// closing migration connection and rejects concurrent pool connections.
	const server = new PGLiteSocketServer({ db, port: 0, maxConnections: 20 });
	let app: ReturnType<typeof buildApp>;

	const audienceWithExamination = {
		key: "with-exam",
		audienceCategoryKey: "test",
		title: "With exam",
		links: [
			{ rel: "self", href: "/api/audiences/with-exam", action: "GET" },
			{ rel: "category", href: "/api/audience-categories/test", action: "GET" },
			{
				rel: "examination",
				href: "/api/audiences/with-exam/examination",
				action: "GET",
			},
		],
	};

	const audienceWithoutExamination = {
		key: "without-exam",
		audienceCategoryKey: "test",
		title: "Without exam",
		links: [
			{ rel: "self", href: "/api/audiences/without-exam", action: "GET" },
			{ rel: "category", href: "/api/audience-categories/test", action: "GET" },
		],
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

		await db.exec("DELETE FROM audiences; DELETE FROM audience_categories");
		await db.exec("INSERT INTO audience_categories VALUES ('test', 'Test')");
		await db.exec(
			"INSERT INTO audiences VALUES ('with-exam', 'test', 'With exam'), ('without-exam', 'test', 'Without exam')",
		);
		await db.exec(
			"INSERT INTO audience_examinations (id, audience_key, title) OVERRIDING SYSTEM VALUE VALUES (123, 'with-exam', 'Test examination')",
		);
		app = buildApp({ databaseUrl: url });
	});

	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});

	it("an audience examination exposes its fields and navigation links", async () => {
		const response = await app.inject("/api/audiences/with-exam/examination");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), {
			id: 123,
			audienceKey: "with-exam",
			title: "Test examination",
			links: [
				{
					rel: "self",
					href: "/api/audiences/with-exam/examination",
					action: "GET",
				},
				{ rel: "audience", href: "/api/audiences/with-exam", action: "GET" },
				{
					rel: "responsibilities",
					href: "/api/audiences/with-exam/examination/responsibilities",
					action: "GET",
				},
			],
		});
	});

	it("the audience list includes examination links only for audiences with examinations", async () => {
		const list = await app.inject("/api/audiences");
		assert.equal(list.statusCode, 200);
		assert.deepEqual(list.json(), [
			audienceWithExamination,
			audienceWithoutExamination,
		]);
	});

	it("an audience with an examination exposes its examination link in detail", async () => {
		const response = await app.inject("/api/audiences/with-exam");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), audienceWithExamination);
	});

	it("an audience without an examination has no examination link in detail", async () => {
		const response = await app.inject("/api/audiences/without-exam");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), audienceWithoutExamination);
	});

	for (const key of ["missing", "without-exam"]) {
		it(`GET /api/audiences/${key}/examination returns 404`, async () => {
			const response = await app.inject(`/api/audiences/${key}/examination`);

			assert.equal(response.statusCode, 404);
		});
	}
});
