import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const db = new PGlite();
const server = new PGLiteSocketServer({ db, port: 0 });

before(async () => {
	await server.start();
	const connection = connect({
		connectionString: `postgres://postgres@${server.getServerConn()}/postgres?sslmode=disable`,
		bigIntMode: "number",
	});
	try {
		await applyMigrations({ connection, migrationsDirectory: "db/migrations" });
	} finally {
		await connection.dispose();
	}
});

after(async () => {
	await server.stop();
	await db.close();
});

test("a Preliminary question cannot have empty text", async () => {
	await assert.rejects(
		db.query(
			"INSERT INTO order_of_penance_preliminary_questions (question_position, text) VALUES (1, '')",
		),
		{ code: "23514" },
	);
});

test("Preliminary question positions must be unique", async () => {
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

test("a Preliminary question position must be at least 1", async () => {
	await assert.rejects(
		db.query(
			"INSERT INTO order_of_penance_preliminary_questions (question_position, text) VALUES (0, 'Question?')",
		),
		{ code: "23514" },
	);
});

test("a Gospel saying cannot have empty text", async () => {
	await assert.rejects(
		db.query(
			"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, '', 'Mt 22:37')",
		),
		{ code: "23514" },
	);
});

test("Gospel saying citations cannot be empty", async () => {
	await assert.rejects(
		db.query(
			"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', '')",
		),
		{ code: "23514" },
	);
});

test("Gospel saying numbers are unique and between 1 and 3", async () => {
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

test("Gospel saying questions require text, a positive position and an existing saying", async () => {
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

test("question positions are unique within each Gospel saying, and deleting one saying cascades only to its questions", async () => {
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
