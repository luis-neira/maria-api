import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

describe("Order of Penance sequence rename", () => {
	const db = new PGlite();

	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql") && name < "00023")
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
		}

		await db.exec(`
			INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', 'Citation');
			INSERT INTO order_of_penance_prep_questions (display_order, text) VALUES (1, 'Prep');
			INSERT INTO order_of_penance_questions (order_of_penance_gospel_saying_id, display_order, text) VALUES (1, 1, 'Question');
		`);
		await db.exec(
			await readFile(
				"db/migrations/00023-rename-penance-sequences.sql",
				"utf8",
			),
		);
	});
	after(() => db.close());

	it("renames owned sequences and preserves their next identity values", async () => {
		for (const [table, sequence, insert] of [
			[
				"order_of_penance_gospel_sayings",
				"order_of_penance_gospel_sayings_id_seq",
				"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (2, 'Next', 'Citation') RETURNING id",
			],
			[
				"order_of_penance_prep_questions",
				"order_of_penance_prep_questions_id_seq",
				"INSERT INTO order_of_penance_prep_questions (display_order, text) VALUES (2, 'Next') RETURNING id",
			],
			[
				"order_of_penance_questions",
				"order_of_penance_questions_id_seq",
				"INSERT INTO order_of_penance_questions (order_of_penance_gospel_saying_id, display_order, text) VALUES (1, 2, 'Next') RETURNING id",
			],
		]) {
			const result = await db.query<{ sequence: string }>(
				"SELECT pg_get_serial_sequence($1, 'id') AS sequence",
				[table],
			);
			assert.equal(result.rows[0]?.sequence, `public.${sequence}`);
			assert.deepEqual((await db.query(insert)).rows, [{ id: 2 }]);
		}
	});
});
