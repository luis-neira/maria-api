import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import type { CommandmentQuestionsRepository } from "#src/commandments/questions/commandment-questions-repository.ts";
import { createCommandmentQuestionsService } from "#src/commandments/questions/commandment-questions-service.ts";
import { AppError } from "#src/errors.ts";

describe("commandment questions service", () => {
	let classUnderTest: ReturnType<typeof createCommandmentQuestionsService>;

	beforeEach(() => {
		const repository: CommandmentQuestionsRepository = {
			async findByCommandmentNumber(number) {
				switch (number) {
					case 1:
						return [
							{ id: 2, commandmentId: 4, questionPosition: 1, text: "First?" },
							{ id: 1, commandmentId: 4, questionPosition: 2, text: "Second?" },
						];
					case 2:
						return [];
					default:
						return undefined;
				}
			},
		};

		classUnderTest = createCommandmentQuestionsService(repository);
	});

	describe("listByCommandmentNumber", () => {
		it("returns the Examination questions for an existing Commandment", async () => {
			const result = await classUnderTest.listByCommandmentNumber(1);

			assert.deepEqual(result, [
				{ id: 2, commandmentId: 4, questionPosition: 1, text: "First?" },
				{ id: 1, commandmentId: 4, questionPosition: 2, text: "Second?" },
			]);
		});

		it("returns an empty list when the Commandment has no questions", async () => {
			const result = await classUnderTest.listByCommandmentNumber(2);

			assert.deepEqual(result, []);
		});

		it("throws a NOT_FOUND AppError when the Commandment is missing", async () => {
			await assert.rejects(classUnderTest.listByCommandmentNumber(3), (err) => {
				assert.ok(err instanceof AppError);
				assert.equal(err.code, "NOT_FOUND");
				return true;
			});
		});
	});
});
