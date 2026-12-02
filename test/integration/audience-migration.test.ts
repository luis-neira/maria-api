import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

test("audience migration preserves categories and ordered examination content", async (t) => {
	const db = new PGlite();
	t.after(() => db.close());
	for (const file of [
		"00011-create-audience-examinations.sql",
		"00012-group-audiences.sql",
	]) {
		await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
	}
	await db.exec(`
		INSERT INTO audience_examinations (audience_key, title) VALUES ('priest', 'Examination');
		INSERT INTO audience_examination_responsibilities (audience_examination_id, position, title)
		VALUES (1, 2, 'Second'), (1, 1, 'First');
		INSERT INTO audience_examination_questions (responsibility_id, question_position, text)
		VALUES (2, 2, 'Second question'), (2, 1, 'First question');
	`);
	await db.exec(
		await readFile("db/migrations/00017-rename-audience-objects.sql", "utf8"),
	);
	const result = await db.query(`
		SELECT c.title AS category, r.position, r.title, q.question_position, q.text
		FROM audiences a JOIN audience_categories c ON c.key = a.audience_category_key
		JOIN audience_examinations e ON e.audience_key = a.key
		JOIN audience_examination_responsibilities r ON r.audience_examination_id = e.id
		JOIN audience_examination_responsibility_questions q ON q.audience_examination_responsibility_id = r.id
		ORDER BY r.position, q.question_position
	`);
	assert.deepEqual(result.rows, [
		{
			category: "Clerical state",
			position: 1,
			title: "First",
			question_position: 1,
			text: "First question",
		},
		{
			category: "Clerical state",
			position: 1,
			title: "First",
			question_position: 2,
			text: "Second question",
		},
	]);
	await assert.rejects(
		db.exec(
			"INSERT INTO audiences (key, audience_category_key, title) VALUES ('invalid', 'missing', 'Invalid')",
		),
		{ code: "23503" },
	);
	await assert.rejects(
		db.exec(
			"INSERT INTO audience_examination_responsibility_questions (audience_examination_responsibility_id, question_position, text) VALUES (2, 1, 'Duplicate')",
		),
		{ code: "23505" },
	);
	await assert.rejects(
		db.exec(
			"INSERT INTO audience_examination_responsibility_questions (audience_examination_responsibility_id, question_position, text) VALUES (999, 1, 'Invalid')",
		),
		{ code: "23503" },
	);
});

test("fresh initialization and repeated seeding create audience examination content", async (t) => {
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
	const result = await db.query<{
		key: string;
		category: string;
		questions: number;
	}>(`
		SELECT a.key, c.key AS category, count(q.id)::int AS questions
		FROM audiences a JOIN audience_categories c ON c.key = a.audience_category_key
		JOIN audience_examinations e ON e.audience_key = a.key
		JOIN audience_examination_responsibilities r ON r.audience_examination_id = e.id
		JOIN audience_examination_responsibility_questions q ON q.audience_examination_responsibility_id = r.id
		GROUP BY a.key, c.key ORDER BY a.key
	`);
	assert.ok(result.rows.length > 0);
	assert.ok(
		result.rows.every((row) => Number(row.questions) > 0 && row.category),
	);
	const oldNames = await db.query(`
		SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace
		AND (relname LIKE 'audience_groups%' OR relname LIKE 'audience_examination_questions%')
		UNION ALL
		SELECT conname FROM pg_constraint WHERE connamespace = 'public'::regnamespace
		AND (conname LIKE 'audience_groups%' OR conname LIKE 'audience_examination_questions%' OR conname LIKE 'audiences_group_key%')
	`);
	assert.deepEqual(oldNames.rows, []);
});
