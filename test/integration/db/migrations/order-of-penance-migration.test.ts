import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

import { migrateAndSeedTwice } from "./migration-helpers.ts";

describe("db/migrations/order-of-penance-migration", () => {
	it("renaming preserves Order of Penance content and relationships", async (t) => {
		const db = new PGlite();
		t.after(() => db.close());

		for (const name of [
			"00008-create-preliminary-questions.sql",
			"00009-create-gospel-sayings.sql",
		]) {
			await db.exec(await readFile(`db/migrations/${name}`, "utf8"));
		}

		await db.exec(`
		INSERT INTO preliminary_questions (question_position, text) VALUES (2, 'Second?'), (1, 'First?');
		INSERT INTO gospel_sayings (number, text, citation) VALUES (1, 'Saying', 'Citation');
		INSERT INTO gospel_saying_questions (gospel_saying_id, question_position, text)
		SELECT id, 1, 'Question?' FROM gospel_sayings;
	`);
		await db.exec(
			await readFile("db/migrations/00015-rename-order-of-penance.sql", "utf8"),
		);
		const oldConstraints = await db.query(`
		SELECT conname FROM pg_constraint
		WHERE conrelid IN ('order_of_penance_preliminary_questions'::regclass,
			'order_of_penance_gospel_sayings'::regclass,
			'order_of_penance_gospel_saying_questions'::regclass)
		AND (conname LIKE 'preliminary_questions_%' OR conname LIKE 'gospel_sayings_%'
			OR conname LIKE 'gospel_saying_questions_%')
	`);
		assert.deepEqual(oldConstraints.rows, []);
		assert.deepEqual(
			(
				await db.query(
					"SELECT question_position, text FROM order_of_penance_preliminary_questions ORDER BY question_position",
				)
			).rows,
			[
				{ question_position: 1, text: "First?" },
				{ question_position: 2, text: "Second?" },
			],
		);
		assert.deepEqual(
			(
				await db.query(
					"SELECT s.number, q.question_position, q.text FROM order_of_penance_gospel_saying_questions q JOIN order_of_penance_gospel_sayings s ON s.id = q.order_of_penance_gospel_saying_id",
				)
			).rows,
			[{ number: 1, question_position: 1, text: "Question?" }],
		);
	});

	it("fresh initialization and repeated seeding retain Order of Penance content", async (t) => {
		const db = new PGlite();
		t.after(() => db.close());
		await migrateAndSeedTwice(db);
		const result =
			await db.query(`SELECT s.number, count(q.id)::integer AS questions
		FROM order_of_penance_gospel_sayings s
		JOIN order_of_penance_gospel_saying_questions q ON q.order_of_penance_gospel_saying_id = s.id
		GROUP BY s.number ORDER BY s.number`);
		assert.deepEqual(result.rows, [
			{ number: 1, questions: 6 },
			{ number: 2, questions: 12 },
			{ number: 3, questions: 6 },
		]);
		assert.deepEqual(
			(
				await db.query(
					"SELECT question_position FROM order_of_penance_preliminary_questions ORDER BY question_position",
				)
			).rows,
			[
				{ question_position: 1 },
				{ question_position: 2 },
				{ question_position: 3 },
			],
		);
	});
});
