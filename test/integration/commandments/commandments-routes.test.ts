import assert from "node:assert/strict";
import { describe, it } from "node:test";

import Fastify from "fastify";

import { errorHandler } from "#src/app-handlers.ts";
import commandmentsRoutes from "#src/commandments/commandments-routes.ts";
import { AppError } from "#src/errors.ts";

describe("commandments/commandments-routes", () => {
	function createApp() {
		const app = Fastify();
		app.setErrorHandler(errorHandler); // as buildApp does
		app.register(commandmentsRoutes, {
			prefix: "/commandments",
			get audienceCategories(): never {
				throw new Error("Unexpected access to audienceCategories");
			},
			get categoryAudiences(): never {
				throw new Error("Unexpected access to categoryAudiences");
			},
			get audiences(): never {
				throw new Error("Unexpected access to audiences");
			},
			get examination(): never {
				throw new Error("Unexpected access to examination");
			},
			get duties(): never {
				throw new Error("Unexpected access to duties");
			},
			get dutyQuestions(): never {
				throw new Error("Unexpected access to dutyQuestions");
			},
			get oopPrepQuestions(): never {
				throw new Error("Unexpected access to oopPrepQuestions");
			},
			get gospelSayings(): never {
				throw new Error("Unexpected access to gospelSayings");
			},
			get gospelSayingQuestions(): never {
				throw new Error("Unexpected access to gospelSayingQuestions");
			},
			get socialTeachingThemes(): never {
				throw new Error("Unexpected access to socialTeachingThemes");
			},
			get socialTeachingThemeQuestions(): never {
				throw new Error("Unexpected access to socialTeachingThemeQuestions");
			},
			get churchPrecepts(): never {
				throw new Error("Unexpected access to churchPrecepts");
			},
			get churchPreceptQuestions(): never {
				throw new Error("Unexpected access to churchPreceptQuestions");
			},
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
