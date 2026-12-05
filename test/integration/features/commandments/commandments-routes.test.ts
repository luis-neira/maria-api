import assert from "node:assert/strict";
import { describe, it } from "node:test";

import Fastify from "fastify";

import { AppError } from "#shared/errors.ts";
import { successResponse } from "#shared/success-response.ts";
import { errorHandler } from "#src/app-handlers.ts";
import commandmentsRoutes from "#src/features/commandments/commandments-routes.ts";

// Routes spread the options to child plugins, so merely reading a dependency
// must not throw; calling any method on an unrelated one must.
function unexpected(name: string): never {
	return new Proxy(
		{},
		{
			get() {
				throw new Error(`Unexpected access to ${name}`);
			},
		},
	) as never;
}

describe("commandments/commandments-routes", () => {
	function createApp() {
		const app = Fastify();
		app.setErrorHandler(errorHandler); // as buildApp does
		app.register(commandmentsRoutes, {
			responses: { success: successResponse },
			prefix: "/commandments",
			stateOfLifeCategories: unexpected("stateOfLifeCategories"),
			categoryStatesOfLife: unexpected("categoryStatesOfLife"),
			statesOfLife: unexpected("statesOfLife"),
			solExamination: unexpected("solExamination"),
			solDuties: unexpected("solDuties"),
			dutyQuestions: unexpected("dutyQuestions"),
			oopPrepQuestions: unexpected("oopPrepQuestions"),
			gospelSayings: unexpected("gospelSayings"),
			gospelSayingQuestions: unexpected("gospelSayingQuestions"),
			socialTeachingThemes: unexpected("socialTeachingThemes"),
			socialTeachingThemeQuestions: unexpected("socialTeachingThemeQuestions"),
			churchPrecepts: unexpected("churchPrecepts"),
			churchPreceptQuestions: unexpected("churchPreceptQuestions"),
			commandments: {
				async list() {
					return [{ number: 1, text: "First" }];
				},
				async getByNumber(number) {
					throw new AppError("NOT_FOUND", `Commandment ${number} not found.`);
				},
			},
			commandmentQuestions: {
				async listByCommandmentNumber(number) {
					return [
						{
							id: 1,
							commandmentNumber: number,
							displayOrder: 1,
							text: "Have I?",
						},
					];
				},
			},
		});
		return app;
	}

	for (const url of [
		"/commandments/0",
		"/commandments/11",
		"/commandments/abc",
		"/commandments/11/questions",
	]) {
		it(`GET ${url} is rejected with 400 before the service runs`, async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({ method: "GET", url });

			assert.equal(response.statusCode, 400);
		});
	}

	it("the Examination question route passes the Commandment number to the service", async (t) => {
		const app = createApp();
		t.after(() => app.close());

		const response = await app.inject({
			method: "GET",
			url: "/commandments/3/questions",
		});

		assert.equal(response.statusCode, 200);
		assert.deepEqual(response.json(), {
			data: [{ id: 1, commandmentNumber: 3, displayOrder: 1, text: "Have I?" }],
		});
	});
});
