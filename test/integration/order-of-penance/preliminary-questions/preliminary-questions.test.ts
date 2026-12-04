import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

describe("order-of-penance/preliminary-questions/preliminary-questions", () => {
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
		await db.exec("TRUNCATE order_of_penance_preliminary_questions");
	});

	after(async () => {
		await server.stop();
		await db.close();
	});

	it("a Preliminary question cannot have empty text", async () => {
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_preliminary_questions (question_position, text) VALUES (1, '')",
			),
			{ code: "23514" },
		);
	});

	it("Preliminary question positions must be unique", async () => {
		await db.query(
			"INSERT INTO order_of_penance_preliminary_questions (question_position, text) VALUES (2, 'First?')",
		);
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_preliminary_questions (question_position, text) VALUES (2, 'Second?')",
			),
			{ code: "23505" },
		);
	});

	it("a Preliminary question position must be at least 1", async () => {
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_preliminary_questions (question_position, text) VALUES (0, 'Question?')",
			),
			{ code: "23514" },
		);
	});
});
