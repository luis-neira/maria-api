import assert from "node:assert/strict";
import { describe, it } from "node:test";

import Fastify from "fastify";

import apiRoutes from "#src/plugins/api.ts";

describe("plugins/api-routes", () => {
	it("path numbers above the 32-bit integer maximum are rejected before the service runs", async (t) => {
		const unused = async () => {
			throw new Error("service must not run");
		};
		const sayingResult = {
			id: 1,
			number: 2147483647,
			text: "text",
			citation: "citation",
			links: [],
		};
		const themeResult = { id: 2147483647, title: "title", order: 1 };
		const app = Fastify();
		t.after(() => app.close());
		app.register(apiRoutes, {
			gospelSayings: {
				list: unused,
				async getByNumber(number: number) {
					if (number !== 2147483647) {
						return unused();
					}

					return sayingResult;
				},
			},
			gospelSayingQuestions: {
				async listByGospelSayingId(id: number) {
					if (id !== 2147483647) {
						return unused();
					}

					return [];
				},
			},
			prefix: "/api",
			audienceCategories: {
				async list() {
					return [];
				},
				async getByKey() {
					throw new Error("not found");
				},
			},
			categoryAudiences: {
				async listByCategoryKey() {
					return [];
				},
			},
			audiences: {
				async list() {
					return [];
				},
				async getByKey() {
					throw new Error("not found");
				},
			},
			preliminaryQuestions: { list: unused },
			socialTeachingThemes: {
				list: unused,
				async getById(id: number) {
					if (id !== 2147483647) {
						return unused();
					}

					return themeResult;
				},
			},
			socialTeachingThemeQuestions: {
				async listbyThemeId(id: number) {
					if (id !== 2147483647) {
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

		for (const path of [
			"/api/order-of-penance/gospel-sayings/#",
			"/api/order-of-penance/gospel-sayings/#/questions",
			"/api/social-teaching-themes/#",
			"/api/social-teaching-themes/#/questions",
		]) {
			const tooLarge = await app.inject({
				method: "GET",
				url: path.replace("#", "2147483648"),
			});
			assert.equal(tooLarge.statusCode, 400, path);
		}

		for (const [path, expected] of [
			["/api/order-of-penance/gospel-sayings/2147483647", 200],
			["/api/order-of-penance/gospel-sayings/2147483647/questions", 200],
			["/api/social-teaching-themes/2147483647", 200],
			["/api/social-teaching-themes/2147483647/questions", 200],
		] as const) {
			const response = await app.inject({ method: "GET", url: path });
			assert.equal(response.statusCode, expected, path);
		}
	});
});
