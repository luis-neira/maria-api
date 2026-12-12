import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useSeededApi } from "../../helpers/seeded-api.ts";

describe("States of life API", () => {
	const api = useSeededApi();

	it("lists the States of life", async () => {
		const { status, body } = await api.get("/api/states-of-life");

		assert.equal(status, 200);
		assert.deepEqual(body.data[0], {
			key: "bishop",
			stateOfLifeCategoryKey: "clerical-state",
			title: "Bishop",
		});
	});

	it("returns the State of life with the requested key", async () => {
		const { status, body } = await api.get("/api/states-of-life/married");

		assert.equal(status, 200);
		assert.deepEqual(body.data, {
			key: "married",
			stateOfLifeCategoryKey: "lay-state",
			title: "Married",
		});
	});

	it("answers 404 for a State of life that does not exist", async () => {
		const { status } = await api.get("/api/states-of-life/nope");

		assert.equal(status, 404);
	});
});
