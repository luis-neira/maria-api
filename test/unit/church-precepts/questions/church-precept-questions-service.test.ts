import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createChurchPreceptQuestionsService } from "#src/church-precepts/questions/church-precept-questions-service.ts";

type Question = {
	id: number;
	churchPreceptNumber: number;
	questionPosition: number;
	text: string;
};

// Mirrors the repository contract: undefined for a missing Church precept,
// [] for an existing Church precept without questions.
function serviceWithQuestionsByChurchPreceptNumber(
	questionsByNumber: Record<number, Question[]>,
) {
	return createChurchPreceptQuestionsService({
		async findByChurchPreceptNumber(number) {
			return questionsByNumber[number];
		},
	});
}

describe("church precept questions service", () => {
	describe("listByChurchPreceptNumber", () => {
		it("returns the Examination questions of the requested Church precept", async () => {
			const classUnderTest = serviceWithQuestionsByChurchPreceptNumber({
				1: [
					{
						id: 7,
						churchPreceptNumber: 1,
						questionPosition: 1,
						text: "First?",
					},
				],
				2: [
					{
						id: 8,
						churchPreceptNumber: 2,
						questionPosition: 1,
						text: "Other?",
					},
				],
			});

			const result = await classUnderTest.listByChurchPreceptNumber(1);

			assert.deepEqual(result, [
				{ id: 7, churchPreceptNumber: 1, questionPosition: 1, text: "First?" },
			]);
		});

		it("returns an empty list for an existing Church precept without questions", async () => {
			const classUnderTest = serviceWithQuestionsByChurchPreceptNumber({
				2: [],
			});

			const result = await classUnderTest.listByChurchPreceptNumber(2);

			assert.deepEqual(result, []);
		});

		it("rejects with a NOT_FOUND AppError when the Church precept does not exist", async () => {
			const classUnderTest = serviceWithQuestionsByChurchPreceptNumber({
				2: [],
			});

			const result = classUnderTest.listByChurchPreceptNumber(3);

			await assert.rejects(result, { name: "AppError", code: "NOT_FOUND" });
		});
	});
});
