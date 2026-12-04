import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

import { migrateAndSeedTwice } from "./migration-helpers.ts";

describe("db/migrations/order-of-penance-migration", () => {
	describe("renaming Order of Penance tables over existing content", () => {
		let db: PGlite;

		beforeEach(async () => {
			db = new PGlite();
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
				await readFile(
					"db/migrations/00015-rename-order-of-penance.sql",
					"utf8",
				),
			);
		});

		afterEach(() => db.close());

		it("no constraint on the renamed tables keeps a pre-rename name", async () => {
			const oldConstraints = await db.query(`
			SELECT conname FROM pg_constraint
			WHERE conrelid IN ('order_of_penance_preliminary_questions'::regclass,
				'order_of_penance_gospel_sayings'::regclass,
				'order_of_penance_gospel_saying_questions'::regclass)
			AND (conname LIKE 'preliminary_questions_%' OR conname LIKE 'gospel_sayings_%'
				OR conname LIKE 'gospel_saying_questions_%')
		`);

			assert.deepEqual(oldConstraints.rows, []);
		});

		it("Preliminary questions keep their text and positions", async () => {
			const result = await db.query(
				"SELECT question_position, text FROM order_of_penance_preliminary_questions ORDER BY question_position",
			);

			assert.deepEqual(result.rows, [
				{ question_position: 1, text: "First?" },
				{ question_position: 2, text: "Second?" },
			]);
		});

		it("Gospel saying questions stay attached to their saying", async () => {
			const result = await db.query(
				"SELECT s.number, q.question_position, q.text FROM order_of_penance_gospel_saying_questions q JOIN order_of_penance_gospel_sayings s ON s.id = q.order_of_penance_gospel_saying_id",
			);

			assert.deepEqual(result.rows, [
				{ number: 1, question_position: 1, text: "Question?" },
			]);
		});
	});

	describe("fresh initialization seeded twice", () => {
		// Read-only tests share one database: migrating and seeding is the expensive part.
		const db = new PGlite();

		before(() => migrateAndSeedTwice(db));

		after(() => db.close());

		// Counts from the Gospel saying questions in db/seed.sql.
		it("each Gospel saying has its seeded questions exactly once", async () => {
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
		});

		it("the three Preliminary questions are seeded exactly once", async () => {
			const result = await db.query(
				"SELECT question_position FROM order_of_penance_preliminary_questions ORDER BY question_position",
			);

			assert.deepEqual(result.rows, [
				{ question_position: 1 },
				{ question_position: 2 },
				{ question_position: 3 },
			]);
		});
	});
});
