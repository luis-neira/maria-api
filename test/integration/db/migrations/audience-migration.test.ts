import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

import { migrateAndSeedTwice } from "./migration-helpers.ts";

describe("db/migrations/audience-migration", () => {
	describe("renaming audience objects over existing content", () => {
		let db: PGlite;

		beforeEach(async () => {
			db = new PGlite();
			for (const file of [
				"00011-create-audience-examinations.sql",
				"00012-group-audiences.sql",
			]) {
				await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
			}
			// Responsibilities and questions are inserted out of position order.
			await db.exec(`
			INSERT INTO audience_examinations (audience_key, title) VALUES ('priest', 'Examination');
			INSERT INTO audience_examination_responsibilities (audience_examination_id, position, title)
			VALUES (1, 2, 'Second'), (1, 1, 'First');
			INSERT INTO audience_examination_questions (responsibility_id, question_position, text)
			VALUES (2, 2, 'Second question'), (2, 1, 'First question');
		`);
			await db.exec(
				await readFile(
					"db/migrations/00017-rename-audience-objects.sql",
					"utf8",
				),
			);
		});

		afterEach(() => db.close());

		it("keeps each audience's category and its ordered examination content", async () => {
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
		});

		it("an audience must belong to an existing category", async () => {
			await assert.rejects(
				db.exec(
					"INSERT INTO audiences (key, audience_category_key, title) VALUES ('invalid', 'missing', 'Invalid')",
				),
				{ code: "23503" },
			);
		});

		it("a question position cannot repeat within one responsibility", async () => {
			await assert.rejects(
				db.exec(
					"INSERT INTO audience_examination_responsibility_questions (audience_examination_responsibility_id, question_position, text) VALUES (2, 1, 'Duplicate')",
				),
				{ code: "23505" },
			);
		});

		it("a question must belong to an existing responsibility", async () => {
			await assert.rejects(
				db.exec(
					"INSERT INTO audience_examination_responsibility_questions (audience_examination_responsibility_id, question_position, text) VALUES (999, 1, 'Invalid')",
				),
				{ code: "23503" },
			);
		});
	});

	describe("fresh initialization seeded twice", () => {
		// Read-only tests share one database: migrating and seeding is the expensive part.
		const db = new PGlite();

		before(() => migrateAndSeedTwice(db));

		after(() => db.close());

		it("married and single audiences have their lay-state responsibilities once each", async () => {
			const result = await db.query(`
			SELECT a.key, c.key AS category, r.display_order
			FROM audiences a JOIN audience_categories c ON c.key = a.audience_category_key
			LEFT JOIN audience_examinations e ON e.audience_key = a.key
			LEFT JOIN audience_examination_responsibilities r ON r.audience_examination_id = e.id
			WHERE a.key IN ('married', 'single')
			ORDER BY a.key, r.display_order
		`);

			assert.deepEqual(result.rows, [
				{ key: "married", category: "lay-state", display_order: 1 },
				{ key: "married", category: "lay-state", display_order: 2 },
				{ key: "married", category: "lay-state", display_order: 3 },
				{ key: "married", category: "lay-state", display_order: 4 },
				{ key: "single", category: "lay-state", display_order: 1 },
				{ key: "single", category: "lay-state", display_order: 2 },
				{ key: "single", category: "lay-state", display_order: 3 },
			]);
		});

		it("every seeded married and single responsibility has questions", async () => {
			const responsibilitiesWithoutQuestions = await db.query(`
			SELECT a.key, r.display_order
			FROM audiences a
			JOIN audience_examinations e ON e.audience_key = a.key
			JOIN audience_examination_responsibilities r ON r.audience_examination_id = e.id
			WHERE a.key IN ('married', 'single')
			AND NOT EXISTS (
				SELECT 1 FROM audience_examination_responsibility_questions q
				WHERE q.audience_examination_responsibility_id = r.id
			)
		`);

			assert.deepEqual(responsibilitiesWithoutQuestions.rows, []);
		});

		it("no table or constraint keeps a pre-rename audience name", async () => {
			const oldNames = await db.query(`
			SELECT relname FROM pg_class WHERE relnamespace = 'public'::regnamespace
			AND (relname LIKE 'audience_groups%' OR relname LIKE 'audience_examination_questions%')
			UNION ALL
			SELECT conname FROM pg_constraint WHERE connamespace = 'public'::regnamespace
			AND (conname LIKE 'audience_groups%' OR conname LIKE 'audience_examination_questions%' OR conname LIKE 'audiences_group_key%')
		`);

			assert.deepEqual(oldNames.rows, []);
		});
	});
});
