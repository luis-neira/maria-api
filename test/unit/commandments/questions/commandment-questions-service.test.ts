import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createCommandmentQuestionsService } from "#src/commandments/questions/commandment-questions-service.ts";

type Question = {
	id: number;
	commandmentId: number;
	questionPosition: number;
	text: string;
};

// Mirrors the repository contract: undefined for a missing Commandment,
// [] for an existing Commandment without questions.
function serviceWithQuestionsByCommandmentNumber(
	questionsByNumber: Record<number, Question[]>,
) {
	return createCommandmentQuestionsService({
		async findByCommandmentNumber(number) {
			return questionsByNumber[number];
		},
	});
}

describe("commandment questions service", () => {
	describe("listByCommandmentNumber", () => {
		it("returns the Examination questions of the requested Commandment", async () => {
			const classUnderTest = serviceWithQuestionsByCommandmentNumber({
				1: [{ id: 7, commandmentId: 4, questionPosition: 1, text: "First?" }],
				2: [{ id: 8, commandmentId: 5, questionPosition: 1, text: "Other?" }],
			});

			const result = await classUnderTest.listByCommandmentNumber(1);

			assert.deepEqual(result, [
				{ id: 7, commandmentId: 4, questionPosition: 1, text: "First?" },
			]);
		});

		it("returns an empty list for an existing Commandment without questions", async () => {
			const classUnderTest = serviceWithQuestionsByCommandmentNumber({ 2: [] });

			const result = await classUnderTest.listByCommandmentNumber(2);

			assert.deepEqual(result, []);
		});

		it("rejects with a NOT_FOUND AppError when the Commandment does not exist", async () => {
			const classUnderTest = serviceWithQuestionsByCommandmentNumber({ 2: [] });

			const result = classUnderTest.listByCommandmentNumber(3);

			await assert.rejects(result, { name: "AppError", code: "NOT_FOUND" });
		});
	});
});
