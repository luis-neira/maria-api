import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useSeededApi } from "../../../../helpers/seeded-api.ts";

type Duty = { id: number; displayOrder: number; title: string };

describe("State of life Examination Duties API", () => {
	const api = useSeededApi(async (database) => {
		await database.pglite.exec(
			`INSERT INTO state_of_life_examinations (state_of_life_key, title) VALUES ('widowed', 'Examination without Duties')`,
		);
	});

	it("lists a State of life's Duties in display order", async () => {
		const { status, body } = await api.get(
			"/api/states-of-life/married/examination/duties",
		);

		assert.equal(status, 200);
		assert.deepEqual(
			body.data.map((d: Duty) => d.title),
			[
				"Responsibilities to God:",
				"Responsibilities to my spouse:",
				"Responsibilities to children:",
				"Responsibilities to society:",
			],
		);
		assert.deepEqual(
			body.data.map((d: Duty) => d.displayOrder),
			[1, 2, 3, 4],
		);
	});

	it("answers 404 for the Duties of a State of life that does not exist", async () => {
		const { status } = await api.get(
			"/api/states-of-life/nope/examination/duties",
		);

		assert.equal(status, 404);
	});

	it("returns the requested Duty", async () => {
		const list = await api.get(
			"/api/states-of-life/married/examination/duties",
		);
		assert.equal(list.status, 200);
		const society: Duty | undefined = list.body.data.find(
			(duty: Duty) => duty.title === "Responsibilities to society:",
		);
		assert.ok(society);

		const { status, body } = await api.get(
			`/api/states-of-life/married/examination/duties/${society.id}`,
		);

		assert.equal(status, 200);
		assert.equal(body.data.id, society.id);
		assert.equal(body.data.title, "Responsibilities to society:");
	});

	it("answers 404 for a Duty that does not exist", async () => {
		const { status } = await api.get(
			"/api/states-of-life/married/examination/duties/999",
		);

		assert.equal(status, 404);
	});

	it("rejects invalid Duty IDs", async () => {
		for (const id of ["abc", "2147483648"]) {
			const { status } = await api.get(
				`/api/states-of-life/married/examination/duties/${id}`,
			);

			assert.equal(status, 400, id);
		}
	});

	it("answers 404 for a Duty belonging to another State of life", async () => {
		const list = await api.get(
			"/api/states-of-life/married/examination/duties",
		);
		assert.equal(list.status, 200);
		const duty: Duty | undefined = list.body.data.find(
			(duty: Duty) => duty.title === "Responsibilities to society:",
		);
		assert.ok(duty);
		const existing = await api.get(
			`/api/states-of-life/married/examination/duties/${duty.id}`,
		);
		assert.equal(existing.status, 200);

		const other = await api.get(
			`/api/states-of-life/single/examination/duties/${duty.id}`,
		);
		assert.equal(other.status, 404);
	});

	it("returns an empty list for an examination with no Duties", async () => {
		const { status, body } = await api.get(
			"/api/states-of-life/widowed/examination/duties",
		);

		assert.equal(status, 200);
		assert.deepEqual(body.data, []);
	});
});
