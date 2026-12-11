import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useSeededApi } from "../../helpers/seeded-api.ts";

describe("order of penance API", () => {
	const api = useSeededApi();

	it("links the form to its Prep questions and Gospel sayings", async () => {
		const { status, body } = await api.get("/api/order-of-penance");

		assert.equal(status, 200);
		assert.deepEqual(body, {
			data: null,
			links: [
				{
					rel: "prep-questions",
					href: "/api/order-of-penance/prep-questions",
					action: "GET",
				},
				{
					rel: "gospel-sayings",
					href: "/api/order-of-penance/gospel-sayings",
					action: "GET",
				},
			],
		});
	});

	it("lists the Prep questions in display order", async () => {
		const { status, body } = await api.get(
			"/api/order-of-penance/prep-questions",
		);

		assert.equal(status, 200);
		assert.equal(body.data[0].displayOrder, 1);
		assert.equal(
			body.data[1].text,
			"Did I forget, or deliberately fail to mention any grave sins in previous confessions?",
		);
	});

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

	it("rejects invalid Gospel saying IDs on both routes", async () => {
		for (const id of ["abc", "2147483648"]) {
			for (const suffix of ["", "/questions"]) {
				const { status } = await api.get(
					`/api/order-of-penance/gospel-sayings/${id}${suffix}`,
				);
				assert.equal(status, 400, `${id}${suffix}`);
			}
		}
	});

	it("lists a Gospel saying's questions in display order", async () => {
		const { status, body } = await api.get(
			"/api/order-of-penance/gospel-sayings/1/questions",
		);

		assert.equal(status, 200);
		assert.equal(body.data[0].displayOrder, 1);
		assert.equal(body.data[0].orderOfPenanceGospelSayingId, 1);
	});

	it("answers 404 for the questions of a Gospel saying that does not exist", async () => {
		const { status } = await api.get(
			"/api/order-of-penance/gospel-sayings/999/questions",
		);

		assert.equal(status, 404);
	});
});

describe("Gospel saying with no questions", () => {
	const api = useSeededApi(async (database) => {
		await database.pglite.exec(
			"DELETE FROM order_of_penance_questions WHERE order_of_penance_gospel_saying_id = 1",
		);
	});

	it("returns an empty list for an existing Gospel saying", async () => {
		const { status, body } = await api.get(
			"/api/order-of-penance/gospel-sayings/1/questions",
		);

		assert.equal(status, 200);
		assert.deepEqual(body.data, []);
	});
});
