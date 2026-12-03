import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createCommandmentsService } from "#src/commandments/commandments-service.ts";

type Commandment = { id: number; number: number; text: string };

// Answers lookups the way the real repository does: undefined when no row has the number.
function serviceWithStoredCommandments(commandments: Commandment[]) {
	return createCommandmentsService({
		async findAll() {
			return commandments;
		},
		async findByCommandmentNumber(number) {
			return commandments.find((commandment) => commandment.number === number);
		},
	});
}

describe("commandments service", () => {
	describe("getByNumber", () => {
		it("returns the Commandment whose number matches, not whose id matches", async () => {
			const classUnderTest = serviceWithStoredCommandments([
				{ id: 1, number: 2, text: "Second" },
				{ id: 2, number: 1, text: "First" },
			]);

			const result = await classUnderTest.getByNumber(1);

			assert.deepEqual(result, { id: 2, number: 1, text: "First" });
		});

		it("rejects with a NOT_FOUND AppError when no Commandment has the number", async () => {
			const classUnderTest = serviceWithStoredCommandments([
				{ id: 1, number: 1, text: "First" },
			]);

			const result = classUnderTest.getByNumber(7);

			await assert.rejects(result, { name: "AppError", code: "NOT_FOUND" });
		});
	});
});
