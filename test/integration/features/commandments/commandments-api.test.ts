import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useSeededApi } from "../../helpers/seeded-api.ts";

describe("Commandment API", () => {
	const api = useSeededApi();

	it("lists the ten Commandments in numeric order", async () => {
		const { status, body } = await api.get("/api/commandments");

		assert.equal(status, 200);
		assert.deepEqual(
			body.data.map((c: { number: number }) => c.number),
			[1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
		);
	});

	it("returns the Commandment with the requested number", async () => {
		const { status, contentType, body } = await api.get("/api/commandments/7");

		assert.equal(status, 200);
		assert.equal(contentType, "application/json; charset=utf-8");
		assert.deepEqual(body.data, { number: 7, text: "You shall not steal" });
	});

	it("returns 404 for a Commandment number above ten", async () => {
		const { status, contentType, body } = await api.get("/api/commandments/11");

		assert.equal(status, 404);
		assert.equal(contentType, "application/problem+json; charset=utf-8");
		assert.equal(body.detail, "Commandment 11 not found.");
	});

	it("rejects invalid Commandment numbers", async () => {
		for (const number of ["abc", "0", "-1", "2147483648"]) {
			const { status, contentType, body } = await api.get(
				`/api/commandments/${number}`,
			);

			assert.equal(status, 400, number);
			assert.equal(contentType, "application/problem+json; charset=utf-8");
			assert.equal(body.status, 400);
			assert.match(body.detail, /number/);
		}
	});
});
