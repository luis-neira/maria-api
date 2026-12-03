import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

const db = new PGlite();
const server = new PGLiteSocketServer({ db, port: 0 });
let app: ReturnType<typeof buildApp>;

before(async () => {
	await server.start();
	const url = `postgres://postgres@${server.getServerConn()}/postgres?sslmode=disable`;
	const connection = connect({ connectionString: url, bigIntMode: "number" });

	try {
		await applyMigrations({ connection, migrationsDirectory: "db/migrations" });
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

test("an audience examination exposes its fields and navigation links", async () => {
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

test("audiences expose examination links only when an examination exists", async () => {
	const list = await app.inject("/api/audiences");
	assert.equal(list.statusCode, 200);

	for (const item of list.json()) {
		const detail = await app.inject(`/api/audiences/${item.key}`);
		assert.equal(detail.statusCode, 200);
		assert.deepEqual(detail.json(), item);
		const link = item.links.find(
			(entry: { rel: string }) => entry.rel === "examination",
		);

		if (item.key === "with-exam") {
			assert.deepEqual(link, {
				rel: "examination",
				href: "/api/audiences/with-exam/examination",
				action: "GET",
			});
			const examination = await app.inject(link.href);
			assert.equal(examination.statusCode, 200);
			const audienceLink = examination
				.json()
				.links.find((entry: { rel: string }) => entry.rel === "audience");
			assert.deepEqual((await app.inject(audienceLink.href)).json(), item);
		} else {
			assert.equal(link, undefined);
		}
	}
});

test("missing audiences and audiences without examinations return 404", async () => {
	for (const key of ["missing", "without-exam"]) {
		assert.equal(
			(await app.inject(`/api/audiences/${key}/examination`)).statusCode,
			404,
		);
	}
});
