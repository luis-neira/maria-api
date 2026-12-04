import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

describe("Order of Penance question rename", () => {
	const db = new PGlite();

	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql") && name < "00020")
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
		}

		await db.exec(`
			INSERT INTO order_of_penance_preliminary_questions (display_order, text) VALUES (2, 'Prep');
			INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', 'Citation');
			INSERT INTO order_of_penance_gospel_saying_questions (order_of_penance_gospel_saying_id, display_order, text) VALUES (1, 3, 'Question');
		`);
		await db.exec(
			await readFile(
				"db/migrations/00020-rename-penance-questions.sql",
				"utf8",
			),
		);
	});
	after(() => db.close());

	it("preserves content, identifiers, relationships, ordering and identity generation", async () => {
		assert.deepEqual(
			(
				await db.query(
					"SELECT id, display_order, text FROM order_of_penance_prep_questions",
				)
			).rows,
			[{ id: 1, display_order: 2, text: "Prep" }],
		);
		assert.deepEqual(
			(
				await db.query(
					"SELECT id, order_of_penance_gospel_saying_id, display_order, text FROM order_of_penance_questions",
				)
			).rows,
			[
				{
					id: 1,
					order_of_penance_gospel_saying_id: 1,
					display_order: 3,
					text: "Question",
				},
			],
		);
		assert.deepEqual(
			(
				await db.query(
					"INSERT INTO order_of_penance_prep_questions (display_order, text) VALUES (1, 'Next') RETURNING id",
				)
			).rows,
			[{ id: 2 }],
		);
		assert.deepEqual(
			(
				await db.query(
					"INSERT INTO order_of_penance_questions (order_of_penance_gospel_saying_id, display_order, text) VALUES (1, 1, 'Next') RETURNING id",
				)
			).rows,
			[{ id: 2 }],
		);
	});

	it("preserves foreign key, uniqueness and value constraints", async () => {
		for (const [sql, code] of [
			[
				"INSERT INTO order_of_penance_prep_questions (display_order, text) VALUES (2, 'Duplicate')",
				"23505",
			],
			[
				"INSERT INTO order_of_penance_prep_questions (display_order, text) VALUES (0, 'Invalid')",
				"23514",
			],
			[
				"INSERT INTO order_of_penance_prep_questions (display_order, text) VALUES (4, '')",
				"23514",
			],
			[
				"INSERT INTO order_of_penance_questions (order_of_penance_gospel_saying_id, display_order, text) VALUES (999, 4, 'Invalid')",
				"23503",
			],
			[
				"INSERT INTO order_of_penance_questions (order_of_penance_gospel_saying_id, display_order, text) VALUES (1, 3, 'Duplicate')",
				"23505",
			],
			[
				"INSERT INTO order_of_penance_questions (order_of_penance_gospel_saying_id, display_order, text) VALUES (1, 0, 'Invalid')",
				"23514",
			],
			[
				"INSERT INTO order_of_penance_questions (order_of_penance_gospel_saying_id, display_order, text) VALUES (1, 4, '')",
				"23514",
			],
		]) {
			await assert.rejects(db.exec(sql), { code });
		}
	});
});
