import assert from "node:assert/strict";
import { it } from "node:test";

import { successResponse } from "#shared/success-response.ts";

it("preserves undefined data instead of replacing it with null", () => {
	assert.deepEqual(successResponse(undefined), { data: undefined });
});
