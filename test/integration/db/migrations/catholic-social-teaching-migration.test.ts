import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

import { migrateAndSeedTwice } from "./migration-helpers.ts";

async function applyMigrationFiles(db: PGlite, files: string[]) {
	for (const file of files) {
		await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
	}
}

async function readThemesSeed() {
	const seed = await readFile("db/seed.sql", "utf8");
	return seed.slice(
		seed.indexOf("INSERT INTO social_teaching_themes"),
		seed.indexOf("INSERT INTO social_teaching_theme_questions"),
	);
}

describe("db/migrations/catholic-social-teaching-migration", () => {
	describe("ordering themes that existed before the order column", () => {
		let db: PGlite;

		beforeEach(async () => {
			db = new PGlite();
			await applyMigrationFiles(db, [
				"00010-create-catholic-social-teaching-supplement.sql",
				"00013-remove-theme-position.sql",
			]);
			await db.exec(
				`INSERT INTO catholic_social_teaching_themes (title) VALUES ('Solidarity'), ('Extra theme'), ('Life and Dignity of the Human Person')`,
			);
		});

		afterEach(() => db.close());

		// Life and Dignity is the first and Solidarity the sixth canonical theme;
		// a theme outside the canonical seven is placed after them, at 8.
		it("gives known themes their canonical order and places unknown themes after them", async () => {
			await applyMigrationFiles(db, [
				"00014-order-catholic-social-teaching-themes.sql",
			]);

			const result = await db.query(
				'SELECT title, "order" FROM catholic_social_teaching_themes ORDER BY "order"',
			);
			assert.deepEqual(result.rows, [
				{ title: "Life and Dignity of the Human Person", order: 1 },
				{ title: "Solidarity", order: 6 },
				{ title: "Extra theme", order: 8 },
			]);
		});
	});

	describe("seeded Social Teaching themes", () => {
		let db: PGlite;

		beforeEach(async () => {
			db = new PGlite();
			await applyMigrationFiles(db, [
				"00010-create-catholic-social-teaching-supplement.sql",
				"00013-remove-theme-position.sql",
				"00014-order-catholic-social-teaching-themes.sql",
				"00016-rename-social-teaching.sql",
			]);
			await db.exec(
				'ALTER TABLE social_teaching_themes RENAME COLUMN "order" TO display_order',
			);
			await db.exec(await readThemesSeed());
		});

		afterEach(() => db.close());

		it("reseeding keeps a theme order that was edited after the first seed", async () => {
			await db.exec(
				"UPDATE social_teaching_themes SET display_order = 9 WHERE title = 'Solidarity'",
			);

			await db.exec(await readThemesSeed());

			const solidarity = await db.query(
				"SELECT display_order FROM social_teaching_themes WHERE title = 'Solidarity'",
			);
			assert.deepEqual(solidarity.rows, [{ display_order: 9 }]);
		});

		it("a theme order must be at least 1", async () => {
			await assert.rejects(
				db.exec(
					`INSERT INTO social_teaching_themes (title, display_order) VALUES ('Invalid', 0)`,
				),
				{ code: "23514" },
			);
		});

		it("two themes cannot share an order", async () => {
			await assert.rejects(
				db.exec(
					`INSERT INTO social_teaching_themes (title, display_order) VALUES ('Duplicate', 1)`,
				),
				{ code: "23505" },
			);
		});
	});

	describe("renaming Social Teaching tables over existing content", () => {
		let db: PGlite;

		beforeEach(async () => {
			db = new PGlite();
			await applyMigrationFiles(db, [
				"00010-create-catholic-social-teaching-supplement.sql",
				"00013-remove-theme-position.sql",
				"00014-order-catholic-social-teaching-themes.sql",
			]);
			await db.exec(`INSERT INTO catholic_social_teaching_themes (title, "order") VALUES ('Solidarity', 6);
			INSERT INTO catholic_social_teaching_questions (theme_id, question_position, text) VALUES (1, 2, 'Second?'), (1, 1, 'First?');`);
			await applyMigrationFiles(db, ["00016-rename-social-teaching.sql"]);
		});

		afterEach(() => db.close());

		it("no table or constraint keeps the Catholic Social Teaching prefix", async () => {
			const oldNames = await db.query(`
			SELECT conname AS name FROM pg_constraint
			WHERE conrelid IN ('social_teaching_themes'::regclass, 'social_teaching_theme_questions'::regclass)
			AND conname LIKE 'catholic_social_teaching_%'
			UNION ALL
			SELECT relname AS name FROM pg_class WHERE relnamespace = 'public'::regnamespace
			AND relname LIKE 'catholic_social_teaching_%'`);

			assert.deepEqual(oldNames.rows, []);
		});

		it("themes keep their order and questions stay attached in position order", async () => {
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
		});

		it("a question must belong to an existing theme", async () => {
			await assert.rejects(
				db.exec(
					"INSERT INTO social_teaching_theme_questions (social_teaching_theme_id, question_position, text) VALUES (99, 1, 'Invalid?')",
				),
				{ code: "23503" },
			);
		});

		it("a question position cannot repeat within one theme", async () => {
			await assert.rejects(
				db.exec(
					"INSERT INTO social_teaching_theme_questions (social_teaching_theme_id, question_position, text) VALUES (1, 1, 'Duplicate?')",
				),
				{ code: "23505" },
			);
		});

		it("deleting a theme deletes its questions", async () => {
			await db.exec("DELETE FROM social_teaching_themes WHERE id = 1");

			const result = await db.query(
				"SELECT * FROM social_teaching_theme_questions",
			);
			assert.deepEqual(result.rows, []);
		});
	});

	describe("fresh initialization seeded twice", () => {
		// Read-only tests share one database: migrating and seeding is the expensive part.
		const db = new PGlite();

		before(() => migrateAndSeedTwice(db));

		after(() => db.close());

		it("the seven canonical themes are seeded once, in canonical order", async () => {
			const result = await db.query(
				"SELECT title, display_order FROM social_teaching_themes ORDER BY display_order",
			);

			assert.deepEqual(result.rows, [
				{ title: "Life and Dignity of the Human Person", display_order: 1 },
				{
					title: "Call to Family, Community, and Participation",
					display_order: 2,
				},
				{ title: "Rights and Responsibilities", display_order: 3 },
				{ title: "Option for the Poor and Vulnerable", display_order: 4 },
				{
					title: "The Dignity of Work and the Rights of Workers",
					display_order: 5,
				},
				{ title: "Solidarity", display_order: 6 },
				{ title: "Care for God’s Creation", display_order: 7 },
			]);
		});

		it("Solidarity's four questions are seeded once, in position order", async () => {
			const result =
				await db.query(`SELECT q.display_order FROM social_teaching_theme_questions q
			JOIN social_teaching_themes t ON t.id = q.social_teaching_theme_id
			WHERE t.title = 'Solidarity' ORDER BY q.display_order`);

			assert.deepEqual(result.rows, [
				{ display_order: 1 },
				{ display_order: 2 },
				{ display_order: 3 },
				{ display_order: 4 },
			]);
		});
	});
});
