import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("audience-categories/audience-categories", () => {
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

		await db.exec("DELETE FROM audiences");
		await db.exec("DELETE FROM audience_categories");
		await db.exec(
			"INSERT INTO audience_categories VALUES ('z', 'Zeta'), ('a', 'Alpha'), ('empty', 'Empty')",
		);
		await db.exec(
			"INSERT INTO audiences VALUES ('z-person', 'a', 'Z Person'), ('a-person', 'a', 'A Person'), ('other', 'z', 'Other')",
		);
		await db.exec(
			"INSERT INTO audience_examinations (audience_key, title) VALUES ('a-person', 'Examination')",
		);
		app = buildApp({ databaseUrl: url });
	});

	after(async () => {
		await app?.close();
		await server.stop();
		await db.close();
	});

	it("categories are ordered by title and expose navigation links", async () => {
		const response = await app.inject("/api/audience-categories");
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), [
			{
				key: "a",
				title: "Alpha",
				links: [
					{ rel: "self", href: "/api/audience-categories/a", action: "GET" },
					{
						rel: "audiences",
						href: "/api/audience-categories/a/audiences",
						action: "GET",
					},
				],
			},
			{
				key: "empty",
				title: "Empty",
				links: [
					{
						rel: "self",
						href: "/api/audience-categories/empty",
						action: "GET",
					},
					{
						rel: "audiences",
						href: "/api/audience-categories/empty/audiences",
						action: "GET",
					},
				],
			},
			{
				key: "z",
				title: "Zeta",
				links: [
					{ rel: "self", href: "/api/audience-categories/z", action: "GET" },
					{
						rel: "audiences",
						href: "/api/audience-categories/z/audiences",
						action: "GET",
					},
				],
			},
		]);
	});

	it("category details and nested audiences navigate with ordered linked resources", async () => {
		const category = (await app.inject("/api/audience-categories/a")).json();
		assert.equal(category.title, "Alpha");

		const response = await app.inject(category.links[1].href);
		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), [
			{
				key: "a-person",
				audienceCategoryKey: "a",
				title: "A Person",
				links: [
					{ rel: "self", href: "/api/audiences/a-person", action: "GET" },
					{
						rel: "category",
						href: "/api/audience-categories/a",
						action: "GET",
					},
					{
						rel: "examination",
						href: "/api/audiences/a-person/examination",
						action: "GET",
					},
				],
			},
			{
				key: "z-person",
				audienceCategoryKey: "a",
				title: "Z Person",
				links: [
					{ rel: "self", href: "/api/audiences/z-person", action: "GET" },
					{
						rel: "category",
						href: "/api/audience-categories/a",
						action: "GET",
					},
				],
			},
		]);

		for (const audience of response.json()) {
			assert.deepEqual(
				(await app.inject(audience.links[0].href)).json(),
				audience,
			);
			assert.deepEqual(
				(await app.inject(audience.links[1].href)).json(),
				category,
			);
		}
	});

	it("missing categories return 404 and existing empty categories return an empty array", async () => {
		for (const path of [
			"/api/audience-categories/missing",
			"/api/audience-categories/missing/audiences",
		]) {
			assert.equal((await app.inject(path)).statusCode, 404, path);
		}

		const response = await app.inject(
			"/api/audience-categories/empty/audiences",
		);

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), []);
	});
});
