import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

describe("audience duty migration", () => {
	const db = new PGlite();
	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql") && name < "00019")
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
		}

		await db.exec(`
			INSERT INTO audience_categories VALUES ('cat', 'Category');
			INSERT INTO audiences VALUES ('aud', 'cat', 'Audience');
			INSERT INTO audience_examinations (audience_key, title) VALUES ('aud', 'Exam');
			INSERT INTO audience_examination_responsibilities (audience_examination_id, display_order, title) VALUES (1, 3, 'Duty');
			INSERT INTO audience_examination_responsibility_questions (audience_examination_responsibility_id, display_order, text) VALUES (1, 4, 'Question');
		`);
		await db.exec(
			await readFile("db/migrations/00019-rename-audience-duties.sql", "utf8"),
		);
	});
	after(() => db.close());
	it("preserves identifiers, relationships, content and order", async () => {
		const result = await db.query(
			`SELECT d.id, d.audience_examination_id, d.display_order, d.title, q.id AS question_id, q.audience_examination_duty_id, q.display_order AS question_order, q.text FROM audience_examination_duties d JOIN audience_examination_questions q ON q.audience_examination_duty_id = d.id`,
		);
		assert.deepEqual(result.rows, [
			{
				id: 1,
				audience_examination_id: 1,
				display_order: 3,
				title: "Duty",
				question_id: 1,
				audience_examination_duty_id: 1,
				question_order: 4,
				text: "Question",
			},
		]);
	});
	it("retains identity generation and constraints", async () => {
		const result = await db.query<{ id: number }>(
			"INSERT INTO audience_examination_duties (audience_examination_id, display_order, title) VALUES (1, 5, 'Another') RETURNING id",
		);
		assert.equal(result.rows[0].id, 2);
		const question = await db.query<{ id: number }>(
			"INSERT INTO audience_examination_questions (audience_examination_duty_id, display_order, text) VALUES (2, 1, 'Another') RETURNING id",
		);
		assert.equal(question.rows[0].id, 2);

		for (const [sql, code] of [
			[
				"INSERT INTO audience_examination_duties (audience_examination_id, display_order, title) VALUES (99, 1, 'Invalid')",
				"23503",
			],
			[
				"INSERT INTO audience_examination_duties (audience_examination_id, display_order, title) VALUES (1, 3, 'Duplicate')",
				"23505",
			],
			[
				"INSERT INTO audience_examination_duties (audience_examination_id, display_order, title) VALUES (1, 0, 'Invalid')",
				"23514",
			],
			[
				"INSERT INTO audience_examination_questions (audience_examination_duty_id, display_order, text) VALUES (99, 1, 'Invalid')",
				"23503",
			],
			[
				"INSERT INTO audience_examination_questions (audience_examination_duty_id, display_order, text) VALUES (1, 4, 'Duplicate')",
				"23505",
			],
			[
				"INSERT INTO audience_examination_questions (audience_examination_duty_id, display_order, text) VALUES (1, 0, 'Invalid')",
				"23514",
			],
		]) {
			await assert.rejects(db.exec(sql), { code });
		}
	});
});
