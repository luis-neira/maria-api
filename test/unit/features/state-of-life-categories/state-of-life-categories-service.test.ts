import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createStateOfLifeCategoriesService } from "#src/features/state-of-life-categories/state-of-life-categories-service.ts";

describe("state of life categories service", () => {
	describe("list", () => {
		it("returns every stored row", async () => {
			const rows = [{ key: "lay", title: "Lay" }];
			const classUnderTest = createStateOfLifeCategoriesService({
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
			const row = [{ key: "lay", title: "Lay" }][0];
			const classUnderTest = createStateOfLifeCategoriesService({
				async list() {
					return [];
				},
				async getByKey() {
					return row;
				},
			});

			const result = await classUnderTest.getByKey("lay");

			assert.deepEqual(result, row);
		});

		it("rejects with a NOT_FOUND AppError naming the key when nothing is found", async () => {
			const classUnderTest = createStateOfLifeCategoriesService({
				async list() {
					return [];
				},
				async getByKey() {
					return undefined;
				},
			});

			const result = classUnderTest.getByKey("lay");

			await assert.rejects(result, {
				name: "AppError",
				code: "NOT_FOUND",
				message: "State of life category lay not found.",
			});
		});
	});
});
