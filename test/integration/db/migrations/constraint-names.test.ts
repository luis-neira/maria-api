import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

describe("constraint names migration", () => {
	const db = new PGlite();
	let beforeDefinitions: unknown[];
	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql") && name < "00022")
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
		}

		await db.exec(
			"INSERT INTO commandments (number, text) VALUES (1, 'Existing'); INSERT INTO commandment_questions (commandment_id, display_order, text) VALUES (1, 1, 'Existing question')",
		);
		beforeDefinitions = (
			await db.query(
				"SELECT conrelid::regclass::text AS table_name, contype, pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE connamespace = 'public'::regnamespace ORDER BY 1, 2, 3",
			)
		).rows;
		await db.exec(
			await readFile(
				"db/migrations/00022-standardize-constraint-names.sql",
				"utf8",
			),
		);
	});
	after(() => db.close());

	it("preserves all constraint definitions and existing data", async () => {
		assert.deepEqual(
			(
				await db.query(
					"SELECT conrelid::regclass::text AS table_name, contype, pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE connamespace = 'public'::regnamespace ORDER BY 1, 2, 3",
				)
			).rows,
			beforeDefinitions,
		);
		assert.deepEqual(
			(await db.query("SELECT text FROM commandment_questions")).rows,
			[{ text: "Existing question" }],
		);
	});

	it("uses current names for constraints and their backing indexes", async () => {
		const result = await db.query<{
			conname: string;
			index_name: string | null;
		}>(
			"SELECT c.conname, i.relname AS index_name FROM pg_constraint c LEFT JOIN pg_class i ON i.oid = c.conindid AND c.contype IN ('p', 'u') WHERE c.conrelid = 'order_of_penance_questions'::regclass ORDER BY c.conname",
		);
		const names = result.rows.map((row) => row.conname);
		assert.ok(names.includes("order_of_penance_questions_pkey"));
		assert.ok(names.includes("order_of_penance_questions_order_key"));
		assert.ok(names.includes("display_order_positive"));
		assert.ok(!names.includes("position_check"));
		assert.ok(
			result.rows.some(
				(row) =>
					row.conname === "order_of_penance_questions_pkey" &&
					row.index_name === row.conname,
			),
		);
	});

	it("keeps constraint identifiers within PostgreSQL's limit and names backing indexes consistently", async () => {
		const invalid = await db.query(`
			SELECT c.conname FROM pg_constraint c
			LEFT JOIN pg_class i ON i.oid = c.conindid
			WHERE c.connamespace = 'public'::regnamespace
			AND (octet_length(c.conname) > 63 OR (c.contype IN ('p', 'u') AND c.conname <> i.relname))
		`);
		assert.deepEqual(invalid.rows, []);
	});

	it("retains enforcement, cascading deletion and identity generation", async () => {
		await assert.rejects(
			db.exec(
				"INSERT INTO commandment_questions (commandment_id, display_order, text) VALUES (1, 1, 'Duplicate')",
			),
			{ code: "23505" },
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO commandment_questions (commandment_id, display_order, text) VALUES (999, 2, 'Missing')",
			),
			{ code: "23503" },
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO commandment_questions (commandment_id, display_order, text) VALUES (1, 0, 'Invalid')",
			),
			{ code: "23514" },
		);
		await assert.rejects(
			db.exec(
				"INSERT INTO commandment_questions (commandment_id, display_order, text) VALUES (1, 2, NULL)",
			),
			{ code: "23502" },
		);
		assert.deepEqual(
			(
				await db.query(
					"INSERT INTO commandments (number, text) VALUES (2, 'Next') RETURNING id",
				)
			).rows,
			[{ id: 2 }],
		);
		await db.exec("BEGIN; DELETE FROM commandments WHERE id = 1");
		assert.deepEqual(
			(await db.query("SELECT * FROM commandment_questions")).rows,
			[],
		);
	});
});
