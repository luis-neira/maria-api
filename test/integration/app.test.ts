import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

import { type AppOptions, buildApp } from "#src/app.ts";
import {
	startTestDatabase,
	type TestDatabase,
} from "./helpers/test-database.ts";

describe("app", () => {
	let database: TestDatabase;

	before(async () => {
		database = await startTestDatabase();
	});

	after(async () => {
		await database.stop();
	});

	function createApp(opts: Partial<AppOptions> = {}) {
		return buildApp({
			databaseUrl: database.databaseUrl,
			enableOverview: false,
			...opts,
		});
	}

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

			assert.equal(
				response.headers["access-control-allow-origin"],
				"https://a.example",
			);
		});

		it("allows each origin of a comma-separated list, ignoring spaces", async (t) => {
			const app = createApp({
				corsAllowedOrigins: "https://a.example, http://b.example:8080",
			});
			t.after(() => app.close());

			const response = await app.inject({
				url: "/api/commandments",
				headers: { origin: "http://b.example:8080" },
			});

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

			assert.equal(response.headers["access-control-allow-origin"], undefined);
		});

		it("allows no origin when none is configured", async (t) => {
			const app = createApp({ corsAllowedOrigins: "   " });
			t.after(() => app.close());

			const response = await app.inject({
				url: "/api/commandments",
				headers: { origin: "https://a.example" },
			});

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

		for (const entry of [
			"not a url",
			"ftp://a.example",
			"https://a.example/path",
			"https://a.example/",
		]) {
			it(`refuses to build with the invalid origin "${entry}"`, () => {
				assert.throws(() => createApp({ corsAllowedOrigins: entry }), {
					message: `Invalid CORS_ALLOWED_ORIGINS entry: ${entry}`,
				});
			});
		}
	});

	describe("health", () => {
		it("reports pass with no-store caching when the database answers", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({ url: "/health" });

			assert.equal(response.statusCode, 200);
			assert.equal(response.headers["cache-control"], "no-store");
			assert.deepEqual(response.json(), {
				status: "pass",
				checks: { database: { status: "pass" } },
			});
		});
	});

	describe("overview", () => {
		it("documents lookup errors for Commandments and Church precepts", async (t) => {
			const app = createApp({ enableOverview: true });
			t.after(() => app.close());

			const response = await app.inject({ url: "/documentation/json" });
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

		it("serves the API documentation when enabled", async (t) => {
			const app = createApp({ enableOverview: true });
			t.after(() => app.close());

			const response = await app.inject({ url: "/documentation/json" });

			assert.equal(response.statusCode, 200);
			assert.equal(response.json().info.title, "maria-api");
			assert.ok(response.json().paths["/api/commandments/"]);
		});

		it("hides the overview's own JSON route from the documentation", async (t) => {
			const app = createApp({ enableOverview: true });
			t.after(() => app.close());

			const response = await app.inject({ url: "/documentation/json" });

			assert.equal(response.json().paths["/json-overview-ui"], undefined);
		});

		it("drops the content security policy on the overview page only", async (t) => {
			const app = createApp({ enableOverview: true });
			t.after(() => app.close());

			const overview = await app.inject({ url: "/fastify-overview-ui/" });
			const api = await app.inject({ url: "/api/commandments" });

			assert.equal(overview.headers["content-security-policy"], undefined);
			assert.ok(api.headers["content-security-policy"]);
		});

		it("does not serve the documentation when disabled", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({ url: "/documentation/json" });

			assert.equal(response.statusCode, 404);
		});
	});
});
