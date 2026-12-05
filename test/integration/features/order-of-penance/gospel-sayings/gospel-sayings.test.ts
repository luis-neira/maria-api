import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

describe("order-of-penance/gospel-sayings/gospel-sayings", () => {
	const db = new PGlite();
	const server = new PGLiteSocketServer({ db, port: 0 });

	before(async () => {
		await server.start();
		const connection = connect({
			connectionString: `postgres://postgres@${server.getServerConn()}/postgres?sslmode=disable`,
			bigIntMode: "number",
		});
		try {
			await applyMigrations({
				connection,
				migrationsDirectory: "db/migrations",
			});
		} finally {
			await connection.dispose();
		}
	});

	beforeEach(async () => {
		await db.exec("TRUNCATE order_of_penance_gospel_sayings CASCADE");
	});

	after(async () => {
		await server.stop();
		await db.close();
	});

	it("a Gospel saying cannot have empty text", async () => {
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_sayings (display_order, text, citation) VALUES (1, '', 'Mt 22:37')",
			),
			{ code: "23514" },
		);
	});

	it("a Gospel saying cannot have an empty citation", async () => {
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_sayings (display_order, text, citation) VALUES (1, 'Saying', '')",
			),
			{ code: "23514" },
		);
	});

	it("a second Gospel saying with the same display order is rejected", async () => {
		await db.query(
			"INSERT INTO order_of_penance_gospel_sayings (display_order, text, citation) VALUES (1, 'Saying', 'Citation')",
		);

		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_sayings (display_order, text, citation) VALUES (1, 'Other', 'Citation')",
			),
			{ code: "23505" },
		);
	});

	it("a Gospel saying display order of 0 is rejected", async () => {
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_sayings (display_order, text, citation) VALUES (0, 'Saying', 'Citation')",
			),
			{ code: "23514" },
		);
	});
});
