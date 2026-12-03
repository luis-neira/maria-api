import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import type { CommandmentsRepository } from "#src/commandments/commandments-repository.ts";
import { createCommandmentsService } from "#src/commandments/commandments-service.ts";
import { AppError } from "#src/errors.ts";

describe("commandments service", () => {
	let classUnderTest: ReturnType<typeof createCommandmentsService>;

	beforeEach(() => {
		const commandments = [
			{ id: 1, number: 2, text: "Second" },
			{ id: 2, number: 1, text: "First" },
		];

		const repository: CommandmentsRepository = {
			async findAll() {
				return [...commandments].sort((a, b) => a.number - b.number);
			},
			async findByCommandmentNumber(number) {
				return commandments.find(
					(commandment) => commandment.number === number,
				);
			},
		};

		classUnderTest = createCommandmentsService(repository);
	});

	describe("getByNumber", () => {
		it("returns the Commandment with the requested number", async () => {
			const result = await classUnderTest.getByNumber(1);

			assert.deepEqual(result, { id: 2, number: 1, text: "First" });
		});

		it("throws a NOT_FOUND AppError when the Commandment is missing", async () => {
			await assert.rejects(classUnderTest.getByNumber(7), (err) => {
				assert.ok(err instanceof AppError);
				assert.equal(err.code, "NOT_FOUND");
				return true;
			});
		});
	});
});
