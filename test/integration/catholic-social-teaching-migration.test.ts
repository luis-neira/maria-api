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
	await db.exec(
		await readFile("db/migrations/00016-rename-social-teaching.sql", "utf8"),
	);
	const seed = await readFile("db/seed.sql", "utf8");
	const themesSeed = seed.slice(
		seed.indexOf("INSERT INTO social_teaching_themes"),
		seed.indexOf("INSERT INTO social_teaching_theme_questions"),
	);
	await db.exec(themesSeed);
	await db.exec(
		"UPDATE social_teaching_themes SET \"order\" = 9 WHERE title = 'Solidarity'",
	);
	await db.exec(themesSeed);
	const solidarity = await db.query(
		"SELECT \"order\" FROM social_teaching_themes WHERE title = 'Solidarity'",
	);
	assert.deepEqual(solidarity.rows, [{ order: 9 }]);
	await assert.rejects(
		db.exec(
			`INSERT INTO social_teaching_themes (title, "order") VALUES ('Invalid', 0)`,
		),
		{ code: "23514" },
	);
	await assert.rejects(
		db.exec(
			`INSERT INTO social_teaching_themes (title, "order") VALUES ('Duplicate', 1)`,
		),
		{ code: "23505" },
	);
});

test("renaming Social Teaching tables preserves data and constraints", async (t) => {
	const db = new PGlite();
	t.after(() => db.close());
	for (const file of [
		"00010-create-catholic-social-teaching-supplement.sql",
		"00013-remove-theme-position.sql",
		"00014-order-catholic-social-teaching-themes.sql",
	]) {
		await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
	}
	await db.exec(`INSERT INTO catholic_social_teaching_themes (title, "order") VALUES ('Solidarity', 6);
		INSERT INTO catholic_social_teaching_questions (theme_id, question_position, text) VALUES (1, 2, 'Second?'), (1, 1, 'First?');`);
	await db.exec(
		await readFile("db/migrations/00016-rename-social-teaching.sql", "utf8"),
	);
	const names = await db.query<{
		name: string;
	}>(`SELECT conname AS name FROM pg_constraint
		WHERE conrelid IN ('social_teaching_themes'::regclass, 'social_teaching_theme_questions'::regclass)
		UNION ALL SELECT relname AS name FROM pg_class WHERE relnamespace = 'public'::regnamespace
		AND relname LIKE 'catholic_social_teaching_%'`);
	assert.ok(
		names.rows.every(
			({ name }) => !name.startsWith("catholic_social_teaching_"),
		),
	);
	const result =
		await db.query(`SELECT t.title, t."order", q.social_teaching_theme_id, q.question_position, q.text
		FROM social_teaching_themes t JOIN social_teaching_theme_questions q ON q.social_teaching_theme_id = t.id
		ORDER BY q.question_position`);
	assert.deepEqual(result.rows, [
		{
			title: "Solidarity",
			order: 6,
			social_teaching_theme_id: 1,
			question_position: 1,
			text: "First?",
		},
		{
			title: "Solidarity",
			order: 6,
			social_teaching_theme_id: 1,
			question_position: 2,
			text: "Second?",
		},
	]);
	await assert.rejects(
		db.exec(
			"INSERT INTO social_teaching_theme_questions (social_teaching_theme_id, question_position, text) VALUES (99, 1, 'Invalid?')",
		),
		{ code: "23503" },
	);
	await assert.rejects(
		db.exec(
			"INSERT INTO social_teaching_theme_questions (social_teaching_theme_id, question_position, text) VALUES (1, 1, 'Duplicate?')",
		),
		{ code: "23505" },
	);
	await db.exec("DELETE FROM social_teaching_themes WHERE id = 1");
	assert.deepEqual(
		(await db.query("SELECT * FROM social_teaching_theme_questions")).rows,
		[],
	);
});

test("fresh database can be seeded repeatedly with ordered Social Teaching content", async (t) => {
	const db = new PGlite();
	t.after(() => db.close());
	const { readdir } = await import("node:fs/promises");
	for (const file of (await readdir("db/migrations"))
		.filter((name) => name.endsWith(".sql"))
		.sort()) {
		await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
	}
	const seed = await readFile("db/seed.sql", "utf8");
	await db.exec(seed);
	await db.exec(seed);
	const themes = await db.query(
		'SELECT title, "order" FROM social_teaching_themes ORDER BY "order"',
	);
	assert.equal(themes.rows.length, 7);
	assert.deepEqual(themes.rows[0], {
		title: "Life and Dignity of the Human Person",
		order: 1,
	});
	const questions =
		await db.query(`SELECT q.question_position, q.text FROM social_teaching_theme_questions q
		JOIN social_teaching_themes t ON t.id = q.social_teaching_theme_id
		WHERE t.title = 'Solidarity' ORDER BY q.question_position`);
	assert.equal(questions.rows.length, 4);
	assert.deepEqual(questions.rows[0], {
		question_position: 1,
		text: "Does the way I spend my time reflect a genuine concern for others?",
	});
});
