import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

import { migrateUpTo } from "./migration-helpers.ts";

describe("state of life migration", () => {
	const db = new PGlite();

	before(async () => {
		await migrateUpTo(db, "00027");
		await db.exec(`
			INSERT INTO audience_examinations (audience_key, title) VALUES ('priest', 'Exam');
			INSERT INTO audience_examination_duties (audience_examination_id, display_order, title) VALUES (1, 1, 'Duty');
			INSERT INTO audience_examination_questions (audience_examination_duty_id, display_order, text) VALUES (1, 1, 'Question');
		`);
		await db.exec(
			await readFile("db/migrations/00027-rename-states-of-life.sql", "utf8"),
		);
	});

	after(() => db.close());

	it("preserves records and relationships", async () => {
		const result =
			await db.query(`SELECT s.key, s.state_of_life_category_key, e.title, d.title AS duty, q.text
			FROM states_of_life s
			JOIN state_of_life_examinations e ON e.state_of_life_key = s.key
			JOIN state_of_life_examination_duties d ON d.state_of_life_examination_id = e.id
			JOIN state_of_life_examination_questions q ON q.state_of_life_examination_duty_id = d.id`);
		assert.deepEqual(result.rows, [
			{
				key: "priest",
				state_of_life_category_key: "clerical-state",
				title: "Exam",
				duty: "Duty",
				text: "Question",
			},
		]);
	});

	it("renames database objects and retains identity and constraints", async () => {
		const oldRelations = await db.query(
			"SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace AND relname LIKE '%audience%'",
		);
		const oldConstraints = await db.query(
			"SELECT conname FROM pg_constraint WHERE connamespace = 'public'::regnamespace AND conname LIKE '%audience%'",
		);
		assert.deepEqual(oldRelations.rows, []);
		assert.deepEqual(oldConstraints.rows, []);
		assert.deepEqual(
			(
				await db.query(
					"SELECT nextval('state_of_life_examinations_id_seq') AS id",
				)
			).rows,
			[{ id: 2 }],
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO state_of_life_examinations (state_of_life_key, title) VALUES ('missing', 'Invalid')",
			),
			{ code: "23503" },
		);
	});
});
