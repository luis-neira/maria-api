import assert from "node:assert/strict";
import { it } from "node:test";

import Fastify from "fastify";
import { Type } from "typebox";

import {
	createSuccessSchema,
	successResponse,
} from "#shared/success-response.ts";

it("preserves arbitrary nested metadata in serialized success responses", async (t) => {
	const app = Fastify();
	t.after(() => app.close());
	app.get(
		"/",
		{
			schema: { response: { 200: createSuccessSchema(Type.String()) } },
		},
		async () =>
			successResponse("result", {
				meta: { count: 2, details: { tags: ["first", "second"] }, next: null },
			}),
	);

	const response = await app.inject({ method: "GET", url: "/" });
	assert.equal(response.statusCode, 200);
	assert.deepEqual(response.json(), {
		data: "result",
		meta: { count: 2, details: { tags: ["first", "second"] }, next: null },
	});
});
