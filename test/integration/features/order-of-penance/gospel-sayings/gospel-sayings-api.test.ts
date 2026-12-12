import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useSeededApi } from "../../../helpers/seeded-api.ts";

describe("Gospel saying API", () => {
	const api = useSeededApi();

	it("lists the three Gospel sayings in display order", async () => {
		const { status, body } = await api.get(
			"/api/order-of-penance/gospel-sayings",
		);

		assert.equal(status, 200);
		assert.deepEqual(
			body.data.map((s: { citation: string }) => s.citation),
			["Mt 22:37", "Jn 15:12", "Jn 14:21"],
		);
	});

	it("returns the Gospel saying with the requested id", async () => {
		const { status, body } = await api.get(
			"/api/order-of-penance/gospel-sayings/2",
		);

		assert.equal(status, 200);
		assert.equal(body.data.citation, "Jn 15:12");
	});

	it("answers 404 for a Gospel saying that does not exist", async () => {
		const { status } = await api.get(
			"/api/order-of-penance/gospel-sayings/999",
		);

		assert.equal(status, 404);
	});

	it("rejects invalid Gospel saying IDs", async () => {
		for (const id of ["abc", "2147483648"]) {
			const { status } = await api.get(
				`/api/order-of-penance/gospel-sayings/${id}`,
			);

			assert.equal(status, 400, id);
		}
	});
});
