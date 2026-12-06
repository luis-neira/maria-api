import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createCommandmentsService } from "#src/features/commandments/commandments-service.ts";

type Commandment = { number: number; text: string };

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
	describe("list", () => {
		it("returns every stored Commandment", async () => {
			const classUnderTest = serviceWithStoredCommandments([
				{ number: 1, text: "First" },
				{ number: 2, text: "Second" },
			]);

			const result = await classUnderTest.list();

			assert.deepEqual(result, [
				{ number: 1, text: "First" },
				{ number: 2, text: "Second" },
			]);
		});
	});

	describe("getByNumber", () => {
		it("returns the Commandment whose number matches", async () => {
			const classUnderTest = serviceWithStoredCommandments([
				{ number: 2, text: "Second" },
				{ number: 1, text: "First" },
			]);

			const result = await classUnderTest.getByNumber(1);

			assert.deepEqual(result, { number: 1, text: "First" });
		});

		it("rejects with a NOT_FOUND AppError when no Commandment has the number", async () => {
			const classUnderTest = serviceWithStoredCommandments([
				{ number: 1, text: "First" },
			]);

			const result = classUnderTest.getByNumber(7);

			await assert.rejects(result, { name: "AppError", code: "NOT_FOUND" });
		});
	});
});
