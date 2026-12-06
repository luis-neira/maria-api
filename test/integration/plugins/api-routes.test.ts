import assert from "node:assert/strict";
import { describe, it } from "node:test";

import Fastify from "fastify";

import { successResponse } from "#shared/success-response.ts";
import apiRoutes from "#src/plugins/api.ts";

const maxInt4 = 2147483647; // PostgreSQL int4 maximum, 2^31 - 1

describe("plugins/api-routes", () => {
	// Every service refuses to run unless it receives exactly maxInt4, so a 200
	// proves the path number reached the service intact.
	function createApp() {
		const unused = async () => {
			throw new Error("service must not run");
		};

		const app = Fastify();
		app.register(apiRoutes, {
			responses: { success: successResponse },
			prefix: "/api",
			gospelSayingsService: {
				list: unused,
				async getById(id: number) {
					if (id !== maxInt4) {
						return unused();
					}

					return {
						id: maxInt4,
						displayOrder: 1,
						text: "text",
						citation: "citation",
					};
				},
			},
			gospelSayingQuestionsService: {
				async listByGospelSayingId(id: number) {
					if (id !== maxInt4) {
						return unused();
					}

					return [];
				},
			},
			stateOfLifeCategoriesService: { list: unused, getByKey: unused },
			categoryStatesOfLifeService: { listByCategoryKey: unused },
			statesOfLifeService: { list: unused, getByKey: unused },
			solExaminationService: undefined as never,
			solDutiesService: undefined as never,
			dutyQuestionsService: undefined as never,
			oopPrepQuestionsService: { list: unused },
			socialTeachingThemesService: {
				list: unused,
				async getById(id: number) {
					if (id !== maxInt4) {
						return unused();
					}

					return { id: maxInt4, title: "title", displayOrder: 1 };
				},
			},
			socialTeachingThemeQuestionsService: {
				async listbyThemeId(id: number) {
					if (id !== maxInt4) {
						return unused();
					}

					return [];
				},
			},
			commandmentsService: { list: unused, getByNumber: unused },
			commandmentQuestionsService: { listByCommandmentNumber: unused },
			churchPreceptsService: { list: unused, getById: unused },
			churchPreceptQuestionsService: { listByChurchPreceptId: unused },
		});

		return app;
	}

	for (const route of [
		"/api/order-of-penance/gospel-sayings/:id",
		"/api/order-of-penance/gospel-sayings/:id/questions",
		"/api/social-teaching-themes/:number",
		"/api/social-teaching-themes/:number/questions",
	]) {
		it(`${route} rejects a number one above the int4 maximum with 400`, async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: route.replace(/:(number|id)/, "2147483648"),
			});

			assert.equal(response.statusCode, 400);
		});

		it(`${route} passes the int4 maximum through to the service`, async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: route.replace(/:(number|id)/, "2147483647"),
			});

			assert.equal(response.statusCode, 200);
		});
	}
});
