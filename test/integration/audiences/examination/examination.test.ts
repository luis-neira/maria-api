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
	};

	const audienceWithoutExamination = {
		key: "without-exam",
		audienceCategoryKey: "test",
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

	it("an audience examination exposes its fields", async () => {
		const response = await app.inject("/api/audiences/with-exam/examination");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), {
			data: {
				id: 123,
				audienceKey: "with-exam",
				title: "Test examination",
			},
		});
	});

	it("the audience list includes audiences with and without examinations", async () => {
		const list = await app.inject("/api/audiences");
		assert.equal(list.statusCode, 200);
		assert.deepEqual(list.json(), {
			data: [audienceWithExamination, audienceWithoutExamination],
		});
	});

	it("an audience with an examination is retrieved by key", async () => {
		const response = await app.inject("/api/audiences/with-exam");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), { data: audienceWithExamination });
	});

	it("an audience without an examination is retrieved by key", async () => {
		const response = await app.inject("/api/audiences/without-exam");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), { data: audienceWithoutExamination });
	});

	for (const key of ["missing", "without-exam"]) {
		it(`GET /api/audiences/${key}/examination returns 404`, async () => {
			const response = await app.inject(`/api/audiences/${key}/examination`);

			assert.equal(response.statusCode, 404);
		});
	}
});
