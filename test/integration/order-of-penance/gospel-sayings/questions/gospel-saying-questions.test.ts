import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

describe("order-of-penance/gospel-sayings/questions/gospel-saying-questions", () => {
	const db = new PGlite();
	const server = new PGLiteSocketServer({ db, port: 0 });
	// Fixed ids so each statement names the saying it targets.
	const firstSayingId = 1;
	const secondSayingId = 2;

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
		await db.exec(
			"TRUNCATE order_of_penance_gospel_sayings CASCADE; INSERT INTO order_of_penance_gospel_sayings (id, number, text, citation) OVERRIDING SYSTEM VALUE VALUES (1, 1, 'First saying', 'Citation'), (2, 2, 'Second saying', 'Citation')",
		);
	});

	after(async () => {
		await server.stop();
		await db.close();
	});

	function insertQuestion(sayingId: number, position: number, text: string) {
		return db.query(
			"INSERT INTO order_of_penance_gospel_saying_questions (order_of_penance_gospel_saying_id, question_position, text) VALUES ($1, $2, $3)",
			[sayingId, position, text],
		);
	}

	it("a Gospel saying question cannot have empty text", async () => {
		await assert.rejects(insertQuestion(firstSayingId, 1, ""), {
			code: "23514",
		});
	});

	it("a Gospel saying question position must be at least 1", async () => {
		await assert.rejects(insertQuestion(firstSayingId, 0, "Question?"), {
			code: "23514",
		});
	});

	it("a Gospel saying question must belong to an existing saying", async () => {
		await assert.rejects(insertQuestion(999999, 1, "Question?"), {
			code: "23503",
		});
	});

	it("a question position cannot repeat within one Gospel saying", async () => {
		await insertQuestion(firstSayingId, 1, "Question?");

		await assert.rejects(insertQuestion(firstSayingId, 1, "Duplicate?"), {
			code: "23505",
		});
	});

	it("the same question position may be used by different Gospel sayings", async () => {
		await insertQuestion(firstSayingId, 1, "Question?");
		await insertQuestion(secondSayingId, 1, "Question?");

		const result = await db.query(
			"SELECT order_of_penance_gospel_saying_id AS saying_id, question_position FROM order_of_penance_gospel_saying_questions ORDER BY saying_id",
		);

		assert.deepEqual(result.rows, [
			{ saying_id: 1, question_position: 1 },
			{ saying_id: 2, question_position: 1 },
		]);
	});

	it("deleting a Gospel saying deletes only its own questions", async () => {
		await insertQuestion(firstSayingId, 1, "First saying question?");
		await insertQuestion(secondSayingId, 1, "Second saying question?");

		await db.query("DELETE FROM order_of_penance_gospel_sayings WHERE id = 1");

		const result = await db.query(
			"SELECT order_of_penance_gospel_saying_id AS saying_id, text FROM order_of_penance_gospel_saying_questions",
		);
		assert.deepEqual(result.rows, [
			{ saying_id: 2, text: "Second saying question?" },
		]);
	});
});
