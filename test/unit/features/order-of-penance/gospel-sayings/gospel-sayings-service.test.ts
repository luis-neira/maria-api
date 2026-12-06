import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createGospelSayingsService } from "#src/features/order-of-penance/gospel-sayings/gospel-sayings-service.ts";

describe("gospel sayings service", () => {
	describe("list", () => {
		it("returns every stored row", async () => {
			const rows = [{ id: 1, displayOrder: 1, text: "T", citation: "Lk 1" }];
			const classUnderTest = createGospelSayingsService({
				async list() {
					return rows;
				},
				async getById() {
					return undefined;
				},
			});

			const result = await classUnderTest.list();

			assert.deepEqual(result, rows);
		});
	});

	describe("getById", () => {
		it("returns the row the Dao finds", async () => {
			const row = [{ id: 1, displayOrder: 1, text: "T", citation: "Lk 1" }][0];
			const classUnderTest = createGospelSayingsService({
				async list() {
					return [];
				},
				async getById() {
					return row;
				},
			});

			const result = await classUnderTest.getById(1);

			assert.deepEqual(result, row);
		});

		it("rejects with a NOT_FOUND AppError naming the key when nothing is found", async () => {
			const classUnderTest = createGospelSayingsService({
				async list() {
					return [];
				},
				async getById() {
					return undefined;
				},
			});

			const result = classUnderTest.getById(1);

			await assert.rejects(result, {
				name: "AppError",
				code: "NOT_FOUND",
				message: "Gospel saying 1 not found.",
			});
		});
	});
});
