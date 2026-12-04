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
				"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, '', 'Mt 22:37')",
			),
			{ code: "23514" },
		);
	});

	it("a Gospel saying cannot have an empty citation", async () => {
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', '')",
			),
			{ code: "23514" },
		);
	});

	it("a second Gospel saying with the same number is rejected", async () => {
		await db.query(
			"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', 'Citation')",
		);

		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Other', 'Citation')",
			),
			{ code: "23505" },
		);
	});

	for (const number of [0, 4]) {
		it(`Gospel saying number ${number} is outside 1 to 3 and rejected`, async () => {
			await assert.rejects(
				db.query(
					"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES ($1, 'Saying', 'Citation')",
					[number],
				),
				{ code: "23514" },
			);
		});
	}
});
