import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

describe("display order migration", () => {
	const db = new PGlite();

	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql") && name < "00018")
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
		}

		await db.exec(`
			INSERT INTO commandments (number, text) VALUES (1, 'Commandment');
			INSERT INTO commandment_questions (commandment_id, question_position, text) VALUES (1, 4, 'Question');
			INSERT INTO church_precepts (number, text) VALUES (1, 'Precept');
			INSERT INTO church_precept_questions (church_precept_number, question_position, text) VALUES (1, 3, 'Question');
			INSERT INTO order_of_penance_preliminary_questions (question_position, text) VALUES (2, 'Question');
			INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', 'Citation');
			INSERT INTO order_of_penance_gospel_saying_questions (order_of_penance_gospel_saying_id, question_position, text) VALUES (1, 5, 'Question');
			INSERT INTO social_teaching_themes (title, "order") VALUES ('Theme', 6);
			INSERT INTO social_teaching_theme_questions (social_teaching_theme_id, question_position, text) VALUES (1, 7, 'Question');
			INSERT INTO audience_categories (key, title) VALUES ('category', 'Category');
			INSERT INTO audiences (key, audience_category_key, title) VALUES ('audience', 'category', 'Audience');
			INSERT INTO audience_examinations (audience_key, title) VALUES ('audience', 'Examination');
			INSERT INTO audience_examination_responsibilities (audience_examination_id, position, title) VALUES (1, 8, 'Responsibility');
			INSERT INTO audience_examination_responsibility_questions (audience_examination_responsibility_id, question_position, text) VALUES (1, 9, 'Question');
		`);
		await db.exec(
			await readFile("db/migrations/00018-rename-display-order.sql", "utf8"),
		);
	});

	after(() => db.close());

	it("preserves editorial order across all renamed columns", async () => {
		const result = await db.query(`
			SELECT 'commandment' AS kind, display_order FROM commandment_questions
			UNION ALL SELECT 'precept', display_order FROM church_precept_questions
			UNION ALL SELECT 'preliminary', display_order FROM order_of_penance_preliminary_questions
			UNION ALL SELECT 'gospel', display_order FROM order_of_penance_gospel_saying_questions
			UNION ALL SELECT 'theme', display_order FROM social_teaching_themes
			UNION ALL SELECT 'theme question', display_order FROM social_teaching_theme_questions
			UNION ALL SELECT 'responsibility', display_order FROM audience_examination_responsibilities
			UNION ALL SELECT 'responsibility question', display_order FROM audience_examination_responsibility_questions
			ORDER BY display_order
		`);
		assert.deepEqual(result.rows, [
			{ kind: "preliminary", display_order: 2 },
			{ kind: "precept", display_order: 3 },
			{ kind: "commandment", display_order: 4 },
			{ kind: "gospel", display_order: 5 },
			{ kind: "theme", display_order: 6 },
			{ kind: "theme question", display_order: 7 },
			{ kind: "responsibility", display_order: 8 },
			{ kind: "responsibility question", display_order: 9 },
		]);
	});

	it("still rejects duplicate and nonpositive question order", async () => {
		await assert.rejects(
			db.exec(
				"INSERT INTO commandment_questions (commandment_id, display_order, text) VALUES (1, 4, 'Duplicate')",
			),
			{ code: "23505" },
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO commandment_questions (commandment_id, display_order, text) VALUES (1, 0, 'Invalid')",
			),
			{ code: "23514" },
		);
	});
});
