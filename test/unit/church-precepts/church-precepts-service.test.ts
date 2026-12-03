import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import type { ChurchPreceptsRepository } from "#src/church-precepts/church-precepts-repository.ts";
import { createChurchPreceptsService } from "#src/church-precepts/church-precepts-service.ts";
import { AppError } from "#src/errors.ts";

describe("church precepts service", () => {
	let classUnderTest: ReturnType<typeof createChurchPreceptsService>;

	beforeEach(() => {
		const churchPrecepts = [
			{ id: 8, number: 1, text: "First" },
			{ id: 4, number: 2, text: "Second" },
		];

		const repository: ChurchPreceptsRepository = {
			async findAll() {
				return churchPrecepts;
			},
			async findByChurchPreceptNumber(number) {
				return churchPrecepts.find((precept) => precept.number === number);
			},
		};

		classUnderTest = createChurchPreceptsService(repository);
	});

	describe("getByNumber", () => {
		it("returns the Church precept with the requested number", async () => {
			const result = await classUnderTest.getByNumber(2);

			assert.deepEqual(result, { id: 4, number: 2, text: "Second" });
		});

		it("throws a NOT_FOUND AppError when the Church precept is missing", async () => {
			await assert.rejects(classUnderTest.getByNumber(3), (err) => {
				assert.ok(err instanceof AppError);
				assert.equal(err.code, "NOT_FOUND");
				return true;
			});
		});
	});
});
