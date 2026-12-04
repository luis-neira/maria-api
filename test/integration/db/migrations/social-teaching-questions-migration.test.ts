import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

describe("Social Teaching questions table rename", () => {
	const db = new PGlite();

	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql") && name < "00021")
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
		}

		await db.exec(`INSERT INTO social_teaching_themes (title, display_order) VALUES ('Theme', 1);
			INSERT INTO social_teaching_theme_questions (social_teaching_theme_id, display_order, text) VALUES (1, 2, 'Second'), (1, 1, 'First');`);
		await db.exec(
			await readFile(
				"db/migrations/00021-rename-social-teaching-questions.sql",
				"utf8",
			),
		);
	});
	after(() => db.close());

	it("preserves questions, identity and constraints", async () => {
		assert.deepEqual(
			(
				await db.query(
					"SELECT id, social_teaching_theme_id, display_order, text FROM social_teaching_questions ORDER BY display_order",
				)
			).rows,
			[
				{ id: 2, social_teaching_theme_id: 1, display_order: 1, text: "First" },
				{
					id: 1,
					social_teaching_theme_id: 1,
					display_order: 2,
					text: "Second",
				},
			],
		);
		assert.deepEqual(
			(
				await db.query(
					"INSERT INTO social_teaching_questions (social_teaching_theme_id, display_order, text) VALUES (1, 3, 'Third') RETURNING id",
				)
			).rows,
			[{ id: 3 }],
		);

		for (const [values, code] of [
			["99, 4, 'Missing theme'", "23503"],
			["1, 1, 'Duplicate'", "23505"],
			["1, 0, 'Invalid order'", "23514"],
			["1, 4, ''", "23514"],
		]) {
			await assert.rejects(
				db.exec(
					`INSERT INTO social_teaching_questions (social_teaching_theme_id, display_order, text) VALUES (${values})`,
				),
				{ code },
			);
		}

		await db.exec("DELETE FROM social_teaching_themes WHERE id = 1");
		assert.deepEqual(
			(await db.query("SELECT id FROM social_teaching_questions")).rows,
			[],
		);
	});
});
