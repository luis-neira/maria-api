import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createOopPrepQuestionsService } from "#src/features/order-of-penance/prep-questions/oop-prep-questions-service.ts";

describe("order of penance prep questions service", () => {
	describe("list", () => {
		it("returns every prep question the Dao holds", async () => {
			const questions = [{ id: 1, displayOrder: 1, text: "Q" }];
			const classUnderTest = createOopPrepQuestionsService({
				async list() {
					return questions;
				},
			});

			const result = await classUnderTest.list();

			assert.deepEqual(result, questions);
		});
	});
});
