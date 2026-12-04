import assert from "node:assert/strict";
import { describe, it } from "node:test";

import Fastify from "fastify";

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
			prefix: "/api",
			gospelSayings: {
				list: unused,
				async getByNumber(number: number) {
					if (number !== maxInt4) {
						return unused();
					}

					return {
						id: 1,
						number: maxInt4,
						text: "text",
						citation: "citation",
						links: [],
					};
				},
			},
			gospelSayingQuestions: {
				async listByGospelSayingId(id: number) {
					if (id !== maxInt4) {
						return unused();
					}

					return [];
				},
			},
			audienceCategories: { list: unused, getByKey: unused },
			categoryAudiences: { listByCategoryKey: unused },
			audiences: { list: unused, getByKey: unused },
			preliminaryQuestions: { list: unused },
			socialTeachingThemes: {
				list: unused,
				async getById(id: number) {
					if (id !== maxInt4) {
						return unused();
					}

					return { id: maxInt4, title: "title", displayOrder: 1 };
				},
			},
			socialTeachingThemeQuestions: {
				async listbyThemeId(id: number) {
					if (id !== maxInt4) {
						return unused();
					}

					return [];
				},
			},
			commandments: { list: unused, getByNumber: unused },
			commandmentQuestions: { listByCommandmentNumber: unused },
			churchPrecepts: { list: unused, getByNumber: unused },
			churchPreceptQuestions: { listByChurchPreceptNumber: unused },
		} as never);
		return app;
	}

	for (const route of [
		"/api/order-of-penance/gospel-sayings/:number",
		"/api/order-of-penance/gospel-sayings/:number/questions",
		"/api/social-teaching-themes/:number",
		"/api/social-teaching-themes/:number/questions",
	]) {
		it(`${route} rejects a number one above the int4 maximum with 400`, async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: route.replace(":number", "2147483648"),
			});

			assert.equal(response.statusCode, 400);
		});

		it(`${route} passes the int4 maximum through to the service`, async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: route.replace(":number", "2147483647"),
			});

			assert.equal(response.statusCode, 200);
		});
	}
});
