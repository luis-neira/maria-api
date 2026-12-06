import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createSolDutiesService } from "#src/features/states-of-life/examination/duties/sol-duties-service.ts";

const duty = {
	id: 3,
	stateOfLifeExaminationId: 1,
	displayOrder: 1,
	title: "Duty",
};

describe("state of life duties service", () => {
	describe("getByStateOfLifeKeyAndId", () => {
		it("returns the duty the Dao finds for the key and id", async () => {
			const classUnderTest = createSolDutiesService({
				async getByStateOfLifeKeyAndId(key, id) {
					return key === "single" && id === 3 ? duty : undefined;
				},
				async listByStateOfLifeKey() {
					return undefined;
				},
			});

			const result = await classUnderTest.getByStateOfLifeKeyAndId("single", 3);

			assert.deepEqual(result, duty);
		});

		it("rejects with a NOT_FOUND AppError when the duty is missing", async () => {
			const classUnderTest = createSolDutiesService({
				async getByStateOfLifeKeyAndId() {
					return undefined;
				},
				async listByStateOfLifeKey() {
					return undefined;
				},
			});

			const result = classUnderTest.getByStateOfLifeKeyAndId("single", 3);

			await assert.rejects(result, {
				name: "AppError",
				code: "NOT_FOUND",
				message: "Duty 3 not found.",
			});
		});
	});

	describe("listByStateOfLifeKey", () => {
		it("returns the duties the Dao finds", async () => {
			const classUnderTest = createSolDutiesService({
				async getByStateOfLifeKeyAndId() {
					return undefined;
				},
				async listByStateOfLifeKey() {
					return [duty];
				},
			});

			const result = await classUnderTest.listByStateOfLifeKey("single");

			assert.deepEqual(result, [duty]);
		});

		it("rejects with a NOT_FOUND AppError when the examination is missing", async () => {
			const classUnderTest = createSolDutiesService({
				async getByStateOfLifeKeyAndId() {
					return undefined;
				},
				async listByStateOfLifeKey() {
					return undefined;
				},
			});

			const result = classUnderTest.listByStateOfLifeKey("single");

			await assert.rejects(result, {
				name: "AppError",
				code: "NOT_FOUND",
				message: "State of life examination single not found.",
			});
		});
	});
});
