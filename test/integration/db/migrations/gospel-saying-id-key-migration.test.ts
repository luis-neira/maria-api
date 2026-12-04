import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

describe("Gospel saying id key migration", () => {
	const db = new PGlite();

	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql") && name < "00026")
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
		}
		// Inserted out of order, so ids differ from numbers.
		await db.exec(`
			INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES
				(3, 'Third', 'Jn 14:21'), (1, 'First', 'Mt 22:37');
			INSERT INTO order_of_penance_questions (order_of_penance_gospel_saying_id, display_order, text) VALUES
				(1, 1, 'Third A'), (2, 1, 'First A'), (2, 2, 'First B');
		`);
		await db.exec(
			await readFile(
				"db/migrations/00026-key-gospel-sayings-by-id.sql",
				"utf8",
			),
		);
	});

	after(() => db.close());

	it("keeps the Gospel sayings in their order", async () => {
		const result = await db.query(
			"SELECT id, display_order, text FROM order_of_penance_gospel_sayings ORDER BY display_order",
		);
		assert.deepEqual(result.rows, [
			{ id: 2, display_order: 1, text: "First" },
			{ id: 1, display_order: 3, text: "Third" },
		]);
	});

	it("keeps every question with the same Gospel saying", async () => {
		const result = await db.query(
			`SELECT s.text AS saying, q.display_order, q.text
			FROM order_of_penance_questions q
			JOIN order_of_penance_gospel_sayings s ON s.id = q.order_of_penance_gospel_saying_id
			ORDER BY q.text`,
		);
		assert.deepEqual(result.rows, [
			{ saying: "First", display_order: 1, text: "First A" },
			{ saying: "First", display_order: 2, text: "First B" },
			{ saying: "Third", display_order: 1, text: "Third A" },
		]);
	});

	it("names the constraints", async () => {
		const result = await db.query(`
			SELECT conname, contype
			FROM pg_constraint
			WHERE conrelid = 'order_of_penance_gospel_sayings'::regclass
			AND contype IN ('p', 'u', 'c')
			ORDER BY 1
		`);
		assert.deepEqual(result.rows, [
			{ conname: "citation_not_empty", contype: "c" },
			{ conname: "display_order_positive", contype: "c" },
			{ conname: "order_of_penance_gospel_sayings_order_key", contype: "u" },
			{ conname: "order_of_penance_gospel_sayings_pkey", contype: "p" },
			{ conname: "text_not_empty", contype: "c" },
		]);
	});

	it("allows a display order above 3 but rejects zero and duplicates", async () => {
		await db.exec(
			"INSERT INTO order_of_penance_gospel_sayings (display_order, text, citation) VALUES (4, 'Fourth', 'Citation')",
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO order_of_penance_gospel_sayings (display_order, text, citation) VALUES (0, 'Zero', 'Citation')",
			),
			{ code: "23514" },
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO order_of_penance_gospel_sayings (display_order, text, citation) VALUES (1, 'Duplicate', 'Citation')",
			),
			{ code: "23505" },
		);
	});
});
