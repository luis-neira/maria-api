import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createChurchPreceptsService } from "#src/church-precepts/church-precepts-service.ts";

type ChurchPrecept = { id: number; number: number; text: string };

// Answers lookups the way the real repository does: undefined when no row has the number.
function serviceWithStoredChurchPrecepts(churchPrecepts: ChurchPrecept[]) {
	return createChurchPreceptsService({
		async findAll() {
			return churchPrecepts;
		},
		async findByChurchPreceptNumber(number) {
			return churchPrecepts.find((precept) => precept.number === number);
		},
	});
}

describe("church precepts service", () => {
	describe("getByNumber", () => {
		it("returns the Church precept whose number matches, not whose id matches", async () => {
			const classUnderTest = serviceWithStoredChurchPrecepts([
				{ id: 2, number: 1, text: "First" },
				{ id: 1, number: 2, text: "Second" },
			]);

			const result = await classUnderTest.getByNumber(2);

			assert.deepEqual(result, { id: 1, number: 2, text: "Second" });
		});

		it("rejects with a NOT_FOUND AppError when no Church precept has the number", async () => {
			const classUnderTest = serviceWithStoredChurchPrecepts([
				{ id: 1, number: 1, text: "First" },
			]);

			const result = classUnderTest.getByNumber(3);

			await assert.rejects(result, { name: "AppError", code: "NOT_FOUND" });
		});
	});
});
