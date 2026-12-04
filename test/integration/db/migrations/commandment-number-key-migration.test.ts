import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

describe("Commandment number key migration", () => {
	const db = new PGlite();

	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql") && name < "00024")
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
		}
		// Ids differ from numbers on purpose, so a wrong mapping shows up.
		await db.exec(`
			INSERT INTO commandments (number, text) VALUES (5, 'Fifth'), (2, 'Second');
			INSERT INTO commandment_questions (commandment_id, display_order, text) VALUES
				(1, 3, 'Fifth B'), (1, 1, 'Fifth A'), (2, 2, 'Second A');
		`);
		await db.exec(
			await readFile(
				"db/migrations/00024-key-commandments-by-number.sql",
				"utf8",
			),
		);
	});

	after(() => db.close());

	it("keeps every question with the same Commandment and display order", async () => {
		const result = await db.query(
			"SELECT commandment_number, display_order, text FROM commandment_questions ORDER BY text",
		);
		assert.deepEqual(result.rows, [
			{ commandment_number: 5, display_order: 1, text: "Fifth A" },
			{ commandment_number: 5, display_order: 3, text: "Fifth B" },
			{ commandment_number: 2, display_order: 2, text: "Second A" },
		]);
	});

	it("keys Commandments by number and names the constraints", async () => {
		const result = await db.query(`
			SELECT conrelid::regclass::text AS table_name, conname, contype
			FROM pg_constraint
			WHERE conrelid IN ('commandments'::regclass, 'commandment_questions'::regclass)
			AND contype IN ('p', 'f', 'u')
			ORDER BY 1, 2
		`);
		assert.deepEqual(result.rows, [
			{
				table_name: "commandment_questions",
				conname: "commandment_fkey",
				contype: "f",
			},
			{
				table_name: "commandment_questions",
				conname: "commandment_questions_order_key",
				contype: "u",
			},
			{
				table_name: "commandment_questions",
				conname: "commandment_questions_pkey",
				contype: "p",
			},
			{
				table_name: "commandments",
				conname: "commandments_pkey",
				contype: "p",
			},
		]);
		const columns = await db.query(
			"SELECT column_name FROM information_schema.columns WHERE table_name = 'commandments' ORDER BY 1",
		);
		assert.deepEqual(columns.rows, [
			{ column_name: "number" },
			{ column_name: "text" },
		]);
	});

	it("still rejects numbers outside 1 to 10, duplicate order and missing Commandments", async () => {
		await assert.rejects(
			db.exec(
				"INSERT INTO commandments (number, text) VALUES (11, 'Eleventh')",
			),
			{ code: "23514" },
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO commandment_questions (commandment_number, display_order, text) VALUES (5, 1, 'Duplicate')",
			),
			{ code: "23505" },
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO commandment_questions (commandment_number, display_order, text) VALUES (9, 1, 'Missing')",
			),
			{ code: "23503" },
		);
	});

	it("deletes a Commandment's questions with it", async () => {
		await db.exec("DELETE FROM commandments WHERE number = 2");
		const result = await db.query(
			"SELECT text FROM commandment_questions WHERE commandment_number = 2",
		);
		assert.deepEqual(result.rows, []);
	});
});
