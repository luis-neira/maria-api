import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import type { ChurchPreceptQuestionsRepository } from "#src/church-precepts/questions/church-precept-questions-repository.ts";
import { createChurchPreceptQuestionsService } from "#src/church-precepts/questions/church-precept-questions-service.ts";
import { AppError } from "#src/errors.ts";

describe("church precept questions service", () => {
	let classUnderTest: ReturnType<typeof createChurchPreceptQuestionsService>;

	beforeEach(() => {
		const repository: ChurchPreceptQuestionsRepository = {
			async findByChurchPreceptNumber(number) {
				switch (number) {
					case 1:
						return [
							{
								id: 2,
								churchPreceptNumber: 1,
								questionPosition: 1,
								text: "First?",
							},
							{
								id: 1,
								churchPreceptNumber: 1,
								questionPosition: 2,
								text: "Second?",
							},
						];
					case 2:
						return [];
					default:
						return undefined;
				}
			},
		};

		classUnderTest = createChurchPreceptQuestionsService(repository);
	});

	describe("listByChurchPreceptNumber", () => {
		it("returns the Examination questions for an existing Church precept", async () => {
			const result = await classUnderTest.listByChurchPreceptNumber(1);

			assert.deepEqual(result, [
				{ id: 2, churchPreceptNumber: 1, questionPosition: 1, text: "First?" },
				{ id: 1, churchPreceptNumber: 1, questionPosition: 2, text: "Second?" },
			]);
		});

		it("returns an empty list when the Church precept has no questions", async () => {
			const result = await classUnderTest.listByChurchPreceptNumber(2);

			assert.deepEqual(result, []);
		});

		it("throws a NOT_FOUND AppError when the Church precept is missing", async () => {
			await assert.rejects(
				classUnderTest.listByChurchPreceptNumber(3),
				(err) => {
					assert.ok(err instanceof AppError);
					assert.equal(err.code, "NOT_FOUND");
					return true;
				},
			);
		});
	});
});
