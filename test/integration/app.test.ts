import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { AppError } from "#shared/errors.ts";
import { type AppOptions, buildApp } from "#src/app.ts";
import {
	startTestDatabase,
	type TestDatabase,
} from "../helpers/test-database.ts";
import { startHealthProbeFixture } from "./helpers/health-probe-fixture.ts";

describe("app", () => {
	let database: TestDatabase;

	before(async () => {
		database = await startTestDatabase();
	});

	after(async () => {
		await database?.stop();
	});

	function createApp(opts: Partial<AppOptions> = {}) {
		return buildApp({
			databaseUrl: database.databaseUrl,
			overview: { swagger: false, fastify: false },
			...opts,
		});
	}

	describe("error responses", () => {
		const scenarios = [
			{
				name: "service unavailable",
				props: { statusCode: 503 },
				status: 503,
				title: "Service Unavailable",
				detail: "Something went wrong.",
				copyHeaders: true,
			},
			{
				name: "another server error",
				props: { statusCode: 502 },
				status: 502,
				title: "Bad Gateway",
				detail: "Something went wrong.",
				copyHeaders: true,
			},
			{
				name: "unknown server error",
				props: { statusCode: 599 },
				status: 599,
				title: "Server Error",
				detail: "Something went wrong.",
				copyHeaders: true,
			},
			{
				name: "status fallback",
				props: { status: 503 },
				status: 503,
				title: "Service Unavailable",
				detail: "Something went wrong.",
				copyHeaders: true,
			},
			{
				name: "invalid preferred status",
				props: { statusCode: 503.5, status: 503 },
				status: 500,
				title: "Internal Server Error",
				detail: "Something went wrong.",
				copyHeaders: false,
			},
			{
				name: "non-error status",
				props: { statusCode: 302 },
				status: 500,
				title: "Internal Server Error",
				detail: "Something went wrong.",
				copyHeaders: false,
			},
			{
				name: "missing status",
				props: {},
				status: 500,
				title: "Internal Server Error",
				detail: "Something went wrong.",
				copyHeaders: false,
			},
			{
				name: "client error",
				props: { statusCode: 429 },
				status: 429,
				title: "Too Many Requests",
				detail: "private failure",
				copyHeaders: true,
			},
		] as const;
		let app: ReturnType<typeof createApp>;

		before(async () => {
			app = createApp();
			for (const [index, scenario] of scenarios.entries()) {
				app.get(`/test-error/${index}`, async () => {
					throw Object.assign(new Error("private failure"), scenario.props, {
						headers: { "retry-after": "30", "x-error-info": "available" },
					});
				});
			}

			app.get("/test-application-error", async () => {
				throw new AppError("NOT_FOUND", "missing item");
			});
			await app.ready();
		});

		after(() => app?.close());

		for (const [index, scenario] of scenarios.entries()) {
			it(`returns a problem for ${scenario.name}`, async () => {
				const response = await app.inject({ url: `/test-error/${index}` });

				assert.equal(response.statusCode, scenario.status);
				assert.equal(
					response.headers["content-type"],
					"application/problem+json; charset=utf-8",
				);
				assert.deepEqual(response.json(), {
					title: scenario.title,
					status: scenario.status,
					detail: scenario.detail,
				});
				assert.equal(
					response.headers["retry-after"],
					scenario.copyHeaders ? "30" : undefined,
				);
				assert.equal(
					response.headers["x-error-info"],
					scenario.copyHeaders ? "available" : undefined,
				);
			});
		}

		it("retains application error responses", async () => {
			const response = await app.inject({ url: "/test-application-error" });

			assert.equal(response.statusCode, 404);
			assert.deepEqual(response.json(), {
				title: "Not Found",
				status: 404,
				detail: "missing item",
			});
		});
	});

	describe("security headers", () => {
		it("sends a locked-down content security policy and no HSTS", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({ url: "/api/commandments" });

			assert.equal(
				response.headers["content-security-policy"],
				"default-src 'none';frame-ancestors 'none'",
			);
			assert.equal(response.headers["x-content-type-options"], "nosniff");
			assert.equal(response.headers["strict-transport-security"], undefined);
		});
	});

	describe("unknown routes", () => {
		it("answers 404 for a path no route serves", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({ url: "/api/nope" });

			assert.equal(response.statusCode, 404);
		});
	});

	describe("CORS", () => {
		it("allows a configured origin", async (t) => {
			const app = createApp({ corsAllowedOrigins: "https://a.example" });
			t.after(() => app.close());

			const response = await app.inject({
				url: "/api/commandments",
				headers: { origin: "https://a.example" },
			});

			assert.equal(response.statusCode, 200);
			assert.equal(
				response.headers["access-control-allow-origin"],
				"https://a.example",
			);
		});

		it("allows the second origin in a comma-separated list with spaces", async (t) => {
			const app = createApp({
				corsAllowedOrigins: "https://a.example, http://b.example:8080",
			});
			t.after(() => app.close());

			const response = await app.inject({
				url: "/api/commandments",
				headers: { origin: "http://b.example:8080" },
			});

			assert.equal(response.statusCode, 200);
			assert.equal(
				response.headers["access-control-allow-origin"],
				"http://b.example:8080",
			);
		});

		it("does not allow an origin that is not configured", async (t) => {
			const app = createApp({ corsAllowedOrigins: "https://a.example" });
			t.after(() => app.close());

			const response = await app.inject({
				url: "/api/commandments",
				headers: { origin: "https://evil.example" },
			});

			assert.equal(response.statusCode, 200);
			assert.equal(response.headers["access-control-allow-origin"], undefined);
		});

		it("allows no origin when none is configured", async (t) => {
			const app = createApp({ corsAllowedOrigins: "   " });
			t.after(() => app.close());

			const response = await app.inject({
				url: "/api/commandments",
				headers: { origin: "https://a.example" },
			});

			assert.equal(response.statusCode, 200);
			assert.equal(response.headers["access-control-allow-origin"], undefined);
		});

		it("answers a preflight request for a configured origin with the GET and HEAD methods", async (t) => {
			const app = createApp({ corsAllowedOrigins: "https://a.example" });
			t.after(() => app.close());

			const response = await app.inject({
				method: "OPTIONS",
				url: "/api/commandments",
				headers: {
					origin: "https://a.example",
					"access-control-request-method": "GET",
				},
			});

			assert.equal(response.statusCode, 204);
			assert.equal(
				response.headers["access-control-allow-methods"],
				"GET, HEAD",
			);
			assert.equal(response.headers["access-control-max-age"], "600");
		});

		it("does not treat an OPTIONS request without preflight headers as CORS", async (t) => {
			const app = createApp({ corsAllowedOrigins: "https://a.example" });
			t.after(() => app.close());

			const response = await app.inject({
				method: "OPTIONS",
				url: "/api/commandments",
			});

			assert.equal(response.headers["access-control-allow-origin"], undefined);
		});

		it("refuses to build with an invalid CORS origin", () => {
			assert.throws(
				() => createApp({ corsAllowedOrigins: "https://a.example/" }),
				{
					message: "Invalid CORS_ALLOWED_ORIGINS entry: https://a.example/",
				},
			);
		});
	});

	describe("health", () => {
		it("reports pass with no-store caching when the database answers", async (t) => {
			const app = createApp();
			t.after(() => app.close());
			app.addHook("preSerialization", async (_request, _reply, payload) => ({
				...(payload as object),
				unexpected: true,
			}));

			const response = await app.inject({ url: "/health" });

			assert.equal(response.statusCode, 200);
			assert.equal(response.headers["cache-control"], "no-store");
			assert.deepEqual(response.json(), {
				status: "pass",
				checks: { database: { status: "pass" } },
			});
		});

		it("reports fail with no-store caching after the database disconnects", async (t) => {
			const database = await startHealthProbeFixture();
			t.after(() => database.stop());
			const app = createApp({ databaseUrl: database.databaseUrl });
			t.after(() => app.close());
			app.addHook("preSerialization", async (_request, _reply, payload) => ({
				...(payload as object),
				unexpected: true,
			}));
			await app.ready();
			assert.equal((await app.inject({ url: "/health" })).statusCode, 200);

			await database.stop();
			const response = await app.inject({ url: "/health" });

			assert.equal(response.statusCode, 503);
			assert.equal(response.headers["cache-control"], "no-store");
			assert.deepEqual(response.json(), {
				status: "fail",
				checks: { database: { status: "fail" } },
			});
		});
	});

	describe("overview", () => {
		for (const scenario of [
			{
				name: "swagger only",
				overview: { swagger: true, fastify: false },
				swagger: 200,
				fastify: 404,
			},
			{
				name: "fastify only",
				overview: { swagger: false, fastify: true },
				swagger: 404,
				fastify: 200,
			},
			{
				name: "both",
				overview: { swagger: true, fastify: true },
				swagger: 200,
				fastify: 200,
			},
			{
				name: "neither",
				overview: { swagger: false, fastify: false },
				swagger: 404,
				fastify: 404,
			},
		]) {
			it(`serves selected UIs for ${scenario.name}`, async (t) => {
				const app = createApp({ overview: scenario.overview });
				t.after(() => app.close());
				assert.equal(
					(await app.inject({ url: "/api/documentation/" })).statusCode,
					scenario.swagger,
				);
				assert.equal(
					(await app.inject({ url: "/fastify-overview-ui/" })).statusCode,
					scenario.fastify,
				);
			});
		}

		describe("both UIs enabled", () => {
			let app: ReturnType<typeof createApp>;

			before(async () => {
				app = createApp({ overview: { swagger: true, fastify: true } });
				await app.ready();
			});

			after(() => app?.close());

			it("keeps the health endpoint out of the OpenAPI document", async () => {
				const response = await app.inject({ url: "/api/documentation/json" });

				assert.equal(response.statusCode, 200);
				assert.equal(response.json().paths["/health"], undefined);
			});

			it("serves Swagger UI and its assets under the API documentation path", async () => {
				const ui = await app.inject({ url: "/api/documentation/" });
				const asset = await app.inject({
					url: "/api/documentation/static/swagger-ui.css",
				});
				const old = await app.inject({ url: "/documentation/" });

				assert.equal(ui.statusCode, 200);
				assert.match(
					ui.headers["content-security-policy"] ?? "",
					/script-src 'self'/,
				);
				assert.equal(asset.statusCode, 200);
				assert.equal(old.statusCode, 404);
			});

			it("does not direct API requests to a fixed server", async () => {
				const response = await app.inject({ url: "/api/documentation/json" });

				assert.equal(response.statusCode, 200);
				assert.equal(response.json().servers, undefined);
			});

			it("documents lookup errors for Commandments and Church precepts", async () => {
				const response = await app.inject({ url: "/api/documentation/json" });
				const paths = response.json().paths;

				for (const path of [
					"/api/commandments/{number}",
					"/api/commandments/{number}/questions/",
					"/api/church-precepts/{id}",
					"/api/church-precepts/{churchPreceptId}/questions/",
				]) {
					for (const status of ["400", "404"]) {
						const error = paths[path].get.responses[status];
						assert.ok(error.description);
						assert.ok(error.content["application/problem+json"].schema);
					}
				}
			});

			it("serves the API documentation when enabled", async () => {
				const response = await app.inject({ url: "/api/documentation/json" });

				assert.equal(response.statusCode, 200);
				assert.equal(response.json().info.title, "maria-api");
				assert.ok(response.json().paths["/api/commandments/"]);
			});

			it("hides the overview's own JSON route from the documentation", async () => {
				const response = await app.inject({ url: "/api/documentation/json" });

				assert.equal(response.json().paths["/json-overview-ui"], undefined);
			});

			it("drops the content security policy on the overview page only", async () => {
				const overview = await app.inject({ url: "/fastify-overview-ui/" });
				const api = await app.inject({ url: "/api/commandments" });

				assert.equal(overview.headers["content-security-policy"], undefined);
				assert.ok(api.headers["content-security-policy"]);
			});
		});

		it("does not serve the documentation when disabled", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({ url: "/api/documentation/json" });

			assert.equal(response.statusCode, 404);
		});
	});
});
