import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useSeededApi } from "../../helpers/seeded-api.ts";

describe("commandments API", () => {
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
		const { status, body } = await api.get("/api/commandments/7");

		assert.equal(status, 200);
		assert.deepEqual(body.data, { number: 7, text: "You shall not steal" });
	});

	it("rejects a Commandment number above ten with 400", async () => {
		const { status } = await api.get("/api/commandments/11");

		assert.equal(status, 400);
	});

	it("lists a Commandment's questions in display order", async () => {
		const { status, body } = await api.get("/api/commandments/3/questions");

		assert.equal(status, 200);
		assert.deepEqual(
			body.data.map((q: { displayOrder: number }) => q.displayOrder),
			[1, 2, 3],
		);
		assert.equal(
			body.data[0].text,
			"Do I go to Mass every Sunday (or Saturday Vigil) and on Holy Days of Obligation?",
		);
	});
});
