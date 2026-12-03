import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

describe("order-of-penance/gospel-sayings/questions/gospel-saying-questions", () => {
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

		await db.query(
			"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', 'Citation')",
		);
	});

	after(async () => {
		await server.stop();
		await db.close();
	});

	it("Gospel saying questions require text, a positive position and an existing saying", async () => {
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_saying_questions (order_of_penance_gospel_saying_id, question_position, text) SELECT id, 1, '' FROM order_of_penance_gospel_sayings WHERE number = 1",
			),
			{ code: "23514" },
		);
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_saying_questions (order_of_penance_gospel_saying_id, question_position, text) SELECT id, 0, 'Question?' FROM order_of_penance_gospel_sayings WHERE number = 1",
			),
			{ code: "23514" },
		);
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_saying_questions (order_of_penance_gospel_saying_id, question_position, text) VALUES (999999, 1, 'Question?')",
			),
			{ code: "23503" },
		);
	});

	it("question positions are unique within each Gospel saying, and deleting one saying cascades only to its questions", async () => {
		await db.query(
			"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (2, 'Other saying', 'Citation')",
		);
		await db.query(
			"INSERT INTO order_of_penance_gospel_saying_questions (order_of_penance_gospel_saying_id, question_position, text) SELECT id, 1, 'Question?' FROM order_of_penance_gospel_sayings WHERE number IN (1, 2)",
		);
		await assert.rejects(
			db.query(
				"INSERT INTO order_of_penance_gospel_saying_questions (order_of_penance_gospel_saying_id, question_position, text) SELECT id, 1, 'Duplicate?' FROM order_of_penance_gospel_sayings WHERE number = 1",
			),
			{ code: "23505" },
		);
		await db.query(
			"DELETE FROM order_of_penance_gospel_sayings WHERE number = 1",
		);
		const result = await db.query(
			"SELECT s.number, q.question_position FROM order_of_penance_gospel_saying_questions q JOIN order_of_penance_gospel_sayings s ON s.id = q.order_of_penance_gospel_saying_id",
		);
		assert.deepEqual(result.rows, [{ number: 2, question_position: 1 }]);
	});
});
