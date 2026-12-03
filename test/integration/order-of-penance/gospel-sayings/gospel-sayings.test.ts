import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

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

	it("Gospel saying citations cannot be empty", async () => {
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', '')",
			),
			{ code: "23514" },
		);
	});

	it("Gospel saying numbers are unique and between 1 and 3", async () => {
		await db.query(
			"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', 'Citation')",
		);
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Other', 'Citation')",
			),
			{ code: "23505" },
		);

		for (const number of [0, 4]) {
			await assert.rejects(
				db.query(
					"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES ($1, 'Saying', 'Citation')",
					[number],
				),
				{ code: "23514" },
			);
		}
	});
});
