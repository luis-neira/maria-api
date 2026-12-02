import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

test("migration preserves existing themes and seeding preserves their order", async (t) => {
	const db = new PGlite();
	t.after(() => db.close());
	await db.exec(
		await readFile(
			"db/migrations/00010-create-catholic-social-teaching-supplement.sql",
			"utf8",
		),
	);
	await db.exec(
		await readFile("db/migrations/00013-remove-theme-position.sql", "utf8"),
	);
	await db.exec(
		`INSERT INTO catholic_social_teaching_themes (title) VALUES ('Solidarity'), ('Extra theme'), ('Life and Dignity of the Human Person')`,
	);
	await db.exec(
		await readFile(
			"db/migrations/00014-order-catholic-social-teaching-themes.sql",
			"utf8",
		),
	);
	const result = await db.query(
		'SELECT title, "order" FROM catholic_social_teaching_themes ORDER BY "order"',
	);
	assert.deepEqual(result.rows, [
		{ title: "Life and Dignity of the Human Person", order: 1 },
		{ title: "Solidarity", order: 6 },
		{ title: "Extra theme", order: 8 },
	]);
	const seed = await readFile("db/seed.sql", "utf8");
	const themesSeed = seed.slice(
		seed.indexOf("INSERT INTO catholic_social_teaching_themes"),
		seed.indexOf("INSERT INTO catholic_social_teaching_questions"),
	);
	await db.exec(themesSeed);
	await db.exec(
		"UPDATE catholic_social_teaching_themes SET \"order\" = 9 WHERE title = 'Solidarity'",
	);
	await db.exec(themesSeed);
	const solidarity = await db.query(
		"SELECT \"order\" FROM catholic_social_teaching_themes WHERE title = 'Solidarity'",
	);
	assert.deepEqual(solidarity.rows, [{ order: 9 }]);
	await assert.rejects(
		db.exec(
			`INSERT INTO catholic_social_teaching_themes (title, "order") VALUES ('Invalid', 0)`,
		),
		{ code: "23514" },
	);
	await assert.rejects(
		db.exec(
			`INSERT INTO catholic_social_teaching_themes (title, "order") VALUES ('Duplicate', 1)`,
		),
		{ code: "23505" },
	);
});
