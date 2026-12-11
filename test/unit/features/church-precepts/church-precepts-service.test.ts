import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createChurchPreceptsService } from "#src/features/church-precepts/church-precepts-service.ts";

type ChurchPrecept = { id: number; displayOrder: number; text: string };

// Answers lookups the way the real repository does: undefined when no row has the id.
function serviceWithStoredChurchPrecepts(churchPrecepts: ChurchPrecept[]) {
	return createChurchPreceptsService({
		async findAll() {
			return churchPrecepts;
		},
		async findById(id) {
			return churchPrecepts.find((precept) => precept.id === id);
		},
	});
}

describe("church precepts service", () => {
	describe("list", () => {
		it("returns every stored Church precept", async () => {
			const classUnderTest = serviceWithStoredChurchPrecepts([
				{ id: 1, displayOrder: 1, text: "First" },
				{ id: 2, displayOrder: 2, text: "Second" },
			]);

			const result = await classUnderTest.list();

			assert.deepEqual(result, [
				{ id: 1, displayOrder: 1, text: "First" },
				{ id: 2, displayOrder: 2, text: "Second" },
			]);
		});
	});

	describe("getById", () => {
		it("returns the Church precept whose id matches, not whose display order matches", async () => {
			const classUnderTest = serviceWithStoredChurchPrecepts([
				{ id: 2, displayOrder: 1, text: "First" },
				{ id: 1, displayOrder: 2, text: "Second" },
			]);

			const result = await classUnderTest.getById(2);

			assert.deepEqual(result, { id: 2, displayOrder: 1, text: "First" });
		});

		it("rejects with a NOT_FOUND AppError when no Church precept has the id", async () => {
			const classUnderTest = serviceWithStoredChurchPrecepts([
				{ id: 1, displayOrder: 1, text: "First" },
			]);

			const result = classUnderTest.getById(3);

			await assert.rejects(result, { name: "AppError", code: "NOT_FOUND" });
		});
	});
});
