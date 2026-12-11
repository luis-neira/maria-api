import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createStatesOfLifeService } from "#src/features/states-of-life/states-of-life-service.ts";

describe("states of life service", () => {
	describe("list", () => {
		it("returns every stored row", async () => {
			const rows = [
				{ key: "single", stateOfLifeCategoryKey: "lay", title: "Single" },
			];
			const classUnderTest = createStatesOfLifeService({
				async list() {
					return rows;
				},
				async getByKey() {
					return undefined;
				},
			});

			const result = await classUnderTest.list();

			assert.deepEqual(result, rows);
		});
	});

	describe("getByKey", () => {
		it("returns the row the Dao finds", async () => {
			const row = [
				{ key: "single", stateOfLifeCategoryKey: "lay", title: "Single" },
			][0];
			const classUnderTest = createStatesOfLifeService({
				async list() {
					return [];
				},
				async getByKey() {
					return row;
				},
			});

			const result = await classUnderTest.getByKey("single");

			assert.deepEqual(result, row);
		});

		it("rejects with a NOT_FOUND AppError naming the key when nothing is found", async () => {
			const classUnderTest = createStatesOfLifeService({
				async list() {
					return [];
				},
				async getByKey() {
					return undefined;
				},
			});

			const result = classUnderTest.getByKey("single");

			await assert.rejects(result, {
				name: "AppError",
				code: "NOT_FOUND",
				message: "State of life single not found.",
			});
		});
	});
});
