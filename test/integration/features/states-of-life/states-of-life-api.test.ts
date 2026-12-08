import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { useSeededApi } from "../../helpers/seeded-api.ts";

type Duty = { id: number; displayOrder: number; title: string };

describe("states of life API", () => {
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

	it("returns the examination written for a State of life", async () => {
		const { status, body } = await api.get(
			"/api/states-of-life/married/examination",
		);

		assert.equal(status, 200);
		assert.equal(
			body.data.title,
			"An Examination of Conscience for Married Persons",
		);
	});

	it("answers 404 for the examination of a State of life that does not exist", async () => {
		const { status } = await api.get("/api/states-of-life/nope/examination");

		assert.equal(status, 404);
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

	it("returns a single Duty and its questions in display order", async () => {
		const list = await api.get(
			"/api/states-of-life/married/examination/duties",
		);
		const society: Duty = list.body.data.find(
			(d: Duty) => d.title === "Responsibilities to society:",
		);
		const dutyUrl = `/api/states-of-life/married/examination/duties/${society.id}`;

		const duty = await api.get(dutyUrl);
		const questions = await api.get(`${dutyUrl}/questions`);

		assert.equal(duty.status, 200);
		assert.equal(duty.body.data.title, "Responsibilities to society:");
		assert.equal(questions.status, 200);
		assert.equal(questions.body.data[0].displayOrder, 1);
		assert.equal(
			questions.body.data[0].stateOfLifeExaminationDutyId,
			society.id,
		);
	});

	it("answers 404 for a Duty that does not exist", async () => {
		const { status } = await api.get(
			"/api/states-of-life/married/examination/duties/999",
		);

		assert.equal(status, 404);
	});

	it("rejects invalid Duty IDs on both routes", async () => {
		for (const id of ["abc", "2147483648"]) {
			for (const suffix of ["", "/questions"]) {
				const { status } = await api.get(
					`/api/states-of-life/married/examination/duties/${id}${suffix}`,
				);
				assert.equal(status, 400, `${id}${suffix}`);
			}
		}
	});

	for (const [description, suffix] of [
		["a Duty", ""],
		["a Duty's questions", "/questions"],
	] as const) {
		it(`answers 404 for ${description} belonging to another State of life`, async () => {
			const list = await api.get(
				"/api/states-of-life/married/examination/duties",
			);
			assert.equal(list.status, 200);
			const duty: Duty | undefined = list.body.data.find(
				(d: Duty) => d.title === "Responsibilities to society:",
			);
			assert.ok(duty);
			const existing = await api.get(
				`/api/states-of-life/married/examination/duties/${duty.id}${suffix}`,
			);
			assert.equal(existing.status, 200);

			const other = await api.get(
				`/api/states-of-life/single/examination/duties/${duty.id}${suffix}`,
			);
			assert.equal(other.status, 404);
		});
	}

	it("answers 404 for the questions of a Duty that does not exist", async () => {
		const { status } = await api.get(
			"/api/states-of-life/married/examination/duties/999/questions",
		);

		assert.equal(status, 404);
	});
});
