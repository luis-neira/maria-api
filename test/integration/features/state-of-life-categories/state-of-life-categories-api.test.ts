import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useSeededApi } from "../../helpers/seeded-api.ts";

describe("state of life categories API", () => {
	const api = useSeededApi();

	it("lists the categories", async () => {
		const { status, body } = await api.get("/api/state-of-life-categories");

		assert.equal(status, 200);
		assert.deepEqual(
			body.data.map((c: { key: string }) => c.key),
			["clerical-state", "consecrated-life", "lay-state"],
		);
	});

	it("returns the category with the requested key", async () => {
		const { status, body } = await api.get(
			"/api/state-of-life-categories/lay-state",
		);

		assert.equal(status, 200);
		assert.deepEqual(body.data, { key: "lay-state", title: "Lay state" });
	});

	it("answers 404 for a category that does not exist", async () => {
		const { status } = await api.get("/api/state-of-life-categories/nope");

		assert.equal(status, 404);
	});

	it("lists only the States of life belonging to the category", async () => {
		const { status, body } = await api.get(
			"/api/state-of-life-categories/lay-state/states-of-life",
		);

		assert.equal(status, 200);
		assert.deepEqual(
			body.data.map((s: { key: string }) => s.key),
			["married", "single", "widowed"],
		);
	});

	it("answers 404 for the States of life of a category that does not exist", async () => {
		const { status } = await api.get(
			"/api/state-of-life-categories/nope/states-of-life",
		);

		assert.equal(status, 404);
	});
});

describe("State of life category with no States of life", () => {
	const api = useSeededApi(async (database) => {
		await database.pglite.exec(
			"INSERT INTO state_of_life_categories (key, title) VALUES ('empty', 'Empty category')",
		);
	});

	it("returns an empty list for an existing category", async () => {
		const { status, body } = await api.get(
			"/api/state-of-life-categories/empty/states-of-life",
		);

		assert.equal(status, 200);
		assert.deepEqual(body.data, []);
	});
});
