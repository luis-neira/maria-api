import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

describe("Church precept id key migration", () => {
	const db = new PGlite();

	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql") && name < "00025")
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
		}
		// Ids differ from numbers on purpose, so a wrong mapping shows up.
		await db.exec(`
			INSERT INTO church_precepts (number, text) VALUES (3, 'Third'), (1, 'First');
			INSERT INTO church_precept_questions (church_precept_number, display_order, text) VALUES
				(3, 2, 'Third B'), (3, 1, 'Third A'), (1, 1, 'First A');
		`);
		await db.exec(
			await readFile(
				"db/migrations/00025-key-church-precepts-by-id.sql",
				"utf8",
			),
		);
	});

	after(() => db.close());

	it("keeps every question with the same Church precept and display order", async () => {
		const result = await db.query(
			`SELECT p.text AS precept, q.display_order, q.text
			FROM church_precept_questions q
			JOIN church_precepts p ON p.id = q.church_precept_id
			ORDER BY q.text`,
		);
		assert.deepEqual(result.rows, [
			{ precept: "First", display_order: 1, text: "First A" },
			{ precept: "Third", display_order: 1, text: "Third A" },
			{ precept: "Third", display_order: 2, text: "Third B" },
		]);
	});

	it("keeps the Church precepts in their order", async () => {
		const result = await db.query(
			"SELECT id, display_order, text FROM church_precepts ORDER BY display_order",
		);
		assert.deepEqual(result.rows, [
			{ id: 2, display_order: 1, text: "First" },
			{ id: 1, display_order: 3, text: "Third" },
		]);
	});

	it("names the constraints", async () => {
		const result = await db.query(`
			SELECT conrelid::regclass::text AS table_name, conname, contype
			FROM pg_constraint
			WHERE conrelid IN ('church_precepts'::regclass, 'church_precept_questions'::regclass)
			AND contype IN ('p', 'f', 'u', 'c')
			AND conname <> 'text_not_empty'
			ORDER BY 1, 2
		`);
		assert.deepEqual(result.rows, [
			{
				table_name: "church_precept_questions",
				conname: "church_precept_fkey",
				contype: "f",
			},
			{
				table_name: "church_precept_questions",
				conname: "church_precept_questions_order_key",
				contype: "u",
			},
			{
				table_name: "church_precept_questions",
				conname: "church_precept_questions_pkey",
				contype: "p",
			},
			{
				table_name: "church_precept_questions",
				conname: "display_order_positive",
				contype: "c",
			},
			{
				table_name: "church_precepts",
				conname: "church_precepts_order_key",
				contype: "u",
			},
			{
				table_name: "church_precepts",
				conname: "church_precepts_pkey",
				contype: "p",
			},
			{
				table_name: "church_precepts",
				conname: "display_order_positive",
				contype: "c",
			},
		]);
	});

	it("allows a display order above 5 but rejects zero and duplicates", async () => {
		await db.exec(
			"INSERT INTO church_precepts (display_order, text) VALUES (6, 'Sixth')",
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO church_precepts (display_order, text) VALUES (0, 'Zero')",
			),
			{ code: "23514" },
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO church_precepts (display_order, text) VALUES (1, 'Duplicate')",
			),
			{ code: "23505" },
		);
	});

	it("rejects duplicate question order and missing Church precepts", async () => {
		await assert.rejects(
			db.exec(
				"INSERT INTO church_precept_questions (church_precept_id, display_order, text) VALUES (1, 1, 'Duplicate')",
			),
			{ code: "23505" },
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO church_precept_questions (church_precept_id, display_order, text) VALUES (99, 1, 'Missing')",
			),
			{ code: "23503" },
		);
	});

	it("deletes a Church precept's questions with it", async () => {
		await db.exec("DELETE FROM church_precepts WHERE id = 2");
		const result = await db.query(
			"SELECT text FROM church_precept_questions WHERE church_precept_id = 2",
		);
		assert.deepEqual(result.rows, []);
	});
});
