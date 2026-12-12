import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useSeededApi } from "../../helpers/seeded-api.ts";

describe("Social Teaching theme API", () => {
	const api = useSeededApi();

	it("lists the seven themes in display order", async () => {
		const { status, body } = await api.get("/api/social-teaching-themes");

		assert.equal(status, 200);
		assert.deepEqual(
			body.data.map((t: { displayOrder: number }) => t.displayOrder),
			[1, 2, 3, 4, 5, 6, 7],
		);
		assert.equal(body.data[0].title, "Life and Dignity of the Human Person");
	});

	it("returns the theme with the requested id", async () => {
		const { status, body } = await api.get("/api/social-teaching-themes/1");

		assert.equal(status, 200);
		assert.equal(body.data.title, "Option for the Poor and Vulnerable");
	});

	it("answers 404 for a theme that does not exist", async () => {
		const { status } = await api.get("/api/social-teaching-themes/999");

		assert.equal(status, 404);
	});

	it("rejects invalid Social Teaching theme IDs", async () => {
		for (const id of ["abc", "2147483648"]) {
			const { status } = await api.get(`/api/social-teaching-themes/${id}`);

			assert.equal(status, 400, id);
		}
	});
});
