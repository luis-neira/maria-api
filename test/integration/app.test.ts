import assert from "node:assert/strict";
import type { OutgoingHttpHeaders } from "node:http";
import { after, before, beforeEach, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { Pool } from "pg";

import { type AppOptions, buildApp } from "#src/app.ts";
import { AppError, type ErrorCode } from "#src/errors.ts";

function pickHeaders(headers: OutgoingHttpHeaders, names: string[]) {
	return Object.fromEntries(names.map((name) => [name, headers[name]]));
}

function securityHeaders(headers: OutgoingHttpHeaders) {
	return pickHeaders(headers, [
		"content-security-policy",
		"cross-origin-resource-policy",
		"x-content-type-options",
		"strict-transport-security",
	]);
}

function corsHeaders(headers: OutgoingHttpHeaders) {
	return pickHeaders(headers, [
		"access-control-allow-origin",
		"access-control-allow-methods",
		"access-control-allow-headers",
		"access-control-max-age",
		"access-control-allow-credentials",
	]);
}

describe("app", () => {
	// A real Postgres (compiled to WASM) in this process, reached over a socket by pg.
	// Port 0: the OS picks a free port, so this never clashes with `npm run db:serve` on 54329.
	const pglite = new PGlite();
	const server = new PGLiteSocketServer({
		db: pglite,
		port: 0,
		maxConnections: 20,
	});
	let databaseUrl = "";

	// The same options server.ts would build from the environment
	function createApp(opts: Partial<AppOptions> = {}) {
		return buildApp({ databaseUrl, ...opts });
	}

	before(async () => {
		await server.start();
		databaseUrl = `postgres://postgres@${server.getServerConn()}/postgres?sslmode=disable`;

		// The same tool and files as `npm run db:migrate`
		const connection = connect({
			connectionString: databaseUrl,
			bigIntMode: "number",
		});
		await applyMigrations({ connection, migrationsDirectory: "db/migrations" });
		await connection.dispose();
	});

	// Every test starts with empty tables and ids from 1. Tests insert their own rows; they don't load db/seed.sql.
	beforeEach(async () => {
		await pglite.exec(
			`TRUNCATE commandment_questions, commandments,
		church_precept_questions, church_precepts,
		order_of_penance_gospel_saying_questions, order_of_penance_gospel_sayings,
		social_teaching_theme_questions, social_teaching_themes,
		order_of_penance_preliminary_questions RESTART IDENTITY`,
		);
	});

	after(async () => {
		await server.stop();
		await pglite.close();
	});

	async function insertCommandment(number: number, text: string) {
		await pglite.query(
			"INSERT INTO commandments (number, text) VALUES ($1, $2)",
			[number, text],
		);
	}

	async function insertChurchPrecept(number: number, text: string) {
		await pglite.query(
			"INSERT INTO church_precepts (number, text) VALUES ($1, $2)",
			[number, text],
		);
	}

	async function insertChurchPreceptQuestion(
		churchPreceptNumber: number,
		position: number,
		text: string,
	) {
		await pglite.query(
			`INSERT INTO church_precept_questions (church_precept_number, question_position, text)
		VALUES ($1, $2, $3)`,
			[churchPreceptNumber, position, text],
		);
	}

	async function insertQuestion(
		commandmentNumber: number,
		position: number,
		text: string,
	) {
		await pglite.query(
			`INSERT INTO commandment_questions (commandment_id, question_position, text)
     SELECT id, $2, $3 FROM commandments WHERE number = $1`,
			[commandmentNumber, position, text],
		);
	}

	describe("Order of Penance", () => {
		it("the Order of Penance form links to its collections", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: "/api/order-of-penance",
			});

			assert.equal(response.statusCode, 200);
			assert.deepEqual(response.json(), {
				links: [
					{
						rel: "preliminary-questions",
						href: "/api/order-of-penance/preliminary-questions",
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

		it("Gospel sayings are ordered and include navigation links", async (t) => {
			await pglite.exec(
				"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (2, 'Second', 'Mark'), (1, 'First', 'Matthew')",
			);
			const app = createApp();
			t.after(() => app.close());
			const response = await app.inject({
				method: "GET",
				url: "/api/order-of-penance/gospel-sayings",
			});
			assert.equal(response.statusCode, 200);
			assert.deepEqual(response.json(), [
				{
					id: 2,
					number: 1,
					text: "First",
					citation: "Matthew",
					links: [
						{
							rel: "self",
							href: "/api/order-of-penance/gospel-sayings/1",
							action: "GET",
						},
						{
							rel: "questions",
							href: "/api/order-of-penance/gospel-sayings/2/questions",
							action: "GET",
						},
					],
				},
				{
					id: 1,
					number: 2,
					text: "Second",
					citation: "Mark",
					links: [
						{
							rel: "self",
							href: "/api/order-of-penance/gospel-sayings/2",
							action: "GET",
						},
						{
							rel: "questions",
							href: "/api/order-of-penance/gospel-sayings/1/questions",
							action: "GET",
						},
					],
				},
			]);
		});

		it("a Gospel saying is retrieved by number with its links", async (t) => {
			await pglite.exec(
				"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (2, 'Second', 'Mark')",
			);
			const app = createApp();
			t.after(() => app.close());
			const response = await app.inject({
				method: "GET",
				url: "/api/order-of-penance/gospel-sayings/2",
			});
			assert.equal(response.statusCode, 200);
			assert.deepEqual(response.json(), {
				id: 1,
				number: 2,
				text: "Second",
				citation: "Mark",
				links: [
					{
						rel: "self",
						href: "/api/order-of-penance/gospel-sayings/2",
						action: "GET",
					},
					{
						rel: "questions",
						href: "/api/order-of-penance/gospel-sayings/1/questions",
						action: "GET",
					},
				],
			});
		});

		it("Gospel saying questions belong to the requested saying and are ordered", async (t) => {
			await pglite.exec(`INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (2, 'Second', 'Mark'), (1, 'First', 'Matthew');
		INSERT INTO order_of_penance_gospel_saying_questions (order_of_penance_gospel_saying_id, question_position, text) VALUES (1, 2, 'Second?'), (2, 1, 'Other?'), (1, 1, 'First?');`);
			const app = createApp();
			t.after(() => app.close());
			const response = await app.inject({
				method: "GET",
				url: "/api/order-of-penance/gospel-sayings/1/questions",
			});
			assert.equal(response.statusCode, 200);
			assert.deepEqual(response.json(), [
				{
					id: 3,
					orderOfPenanceGospelSayingId: 1,
					questionPosition: 1,
					text: "First?",
				},
				{
					id: 1,
					orderOfPenanceGospelSayingId: 1,
					questionPosition: 2,
					text: "Second?",
				},
			]);
		});

		it("an existing Gospel saying without questions returns an empty array", async (t) => {
			await pglite.exec(
				"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'First', 'Matthew')",
			);
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: "/api/order-of-penance/gospel-sayings/1/questions",
			});

			assert.equal(response.statusCode, 200);
			assert.deepEqual(response.json(), []);
		});

		for (const suffix of ["", "/questions"]) {
			for (const number of ["0", "-1", "2.5", "abc", "2147483648"]) {
				it(`GET /api/order-of-penance/gospel-sayings/${number}${suffix} rejects the invalid number with 400`, async (t) => {
					const app = createApp();
					t.after(() => app.close());

					const response = await app.inject({
						method: "GET",
						url: `/api/order-of-penance/gospel-sayings/${number}${suffix}`,
					});

					assert.equal(response.statusCode, 400);
				});
			}

			it(`GET /api/order-of-penance/gospel-sayings/4${suffix} returns 404 for a valid number with no saying`, async (t) => {
				const app = createApp();
				t.after(() => app.close());

				const response = await app.inject({
					method: "GET",
					url: `/api/order-of-penance/gospel-sayings/4${suffix}`,
				});

				assert.equal(response.statusCode, 404);
			});
		}

		it("Preliminary questions return an empty array when none exist", async (t) => {
			const app = createApp();
			t.after(() => app.close());
			const res = await app.inject({
				method: "GET",
				url: "/api/order-of-penance/preliminary-questions",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), []);
		});

		it("Preliminary questions are returned in position order", async (t) => {
			await pglite.exec(
				"INSERT INTO order_of_penance_preliminary_questions (question_position, text) VALUES (2, 'Second?'), (1, 'First?')",
			);
			const app = createApp();
			t.after(() => app.close());
			const res = await app.inject({
				method: "GET",
				url: "/api/order-of-penance/preliminary-questions",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), [
				{ id: 2, questionPosition: 1, text: "First?" },
				{ id: 1, questionPosition: 2, text: "Second?" },
			]);
		});
	});

	describe("Social Teaching themes", () => {
		it("the Social Teaching themes list is available when empty", async (t) => {
			const app = createApp();
			t.after(() => app.close());
			const res = await app.inject({
				method: "GET",
				url: "/api/social-teaching-themes",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), []);
		});

		describe("with questions", () => {
			// Inserted out of order: theme 1 is ordered second, and its questions are reversed.
			beforeEach(async () => {
				await pglite.exec(`INSERT INTO social_teaching_themes (title, "order") VALUES ('Second', 2), ('First', 1);
			INSERT INTO social_teaching_theme_questions (social_teaching_theme_id, question_position, text) VALUES (1, 2, 'Second?'), (1, 1, 'First?');`);
			});

			it("themes are listed by order, not by id", async (t) => {
				const app = createApp();
				t.after(() => app.close());

				const response = await app.inject({
					method: "GET",
					url: "/api/social-teaching-themes",
				});

				assert.deepEqual(response.json(), [
					{ id: 2, title: "First", order: 1 },
					{ id: 1, title: "Second", order: 2 },
				]);
			});

			it("a theme is retrieved by id", async (t) => {
				const app = createApp();
				t.after(() => app.close());

				const response = await app.inject({
					method: "GET",
					url: "/api/social-teaching-themes/1",
				});

				assert.equal(response.statusCode, 200);
				assert.deepEqual(response.json(), { id: 1, title: "Second", order: 2 });
			});

			it("a theme's questions are listed in position order", async (t) => {
				const app = createApp();
				t.after(() => app.close());

				const response = await app.inject({
					method: "GET",
					url: "/api/social-teaching-themes/1/questions",
				});

				assert.deepEqual(response.json(), [
					{
						id: 2,
						socialTeachingThemeId: 1,
						questionPosition: 1,
						text: "First?",
					},
					{
						id: 1,
						socialTeachingThemeId: 1,
						questionPosition: 2,
						text: "Second?",
					},
				]);
			});

			it("an existing theme without questions returns an empty array", async (t) => {
				const app = createApp();
				t.after(() => app.close());

				const response = await app.inject({
					method: "GET",
					url: "/api/social-teaching-themes/2/questions",
				});

				assert.deepEqual(response.json(), []);
			});

			for (const suffix of ["", "/questions"]) {
				it(`GET /api/social-teaching-themes/999${suffix} returns a 404 naming the missing theme`, async (t) => {
					const app = createApp();
					t.after(() => app.close());

					const response = await app.inject({
						method: "GET",
						url: `/api/social-teaching-themes/999${suffix}`,
					});

					assert.equal(response.statusCode, 404);
					assert.equal(
						response.json().detail,
						"Social Teaching theme 999 not found.",
					);
				});

				it(`GET /api/social-teaching-themes/abc${suffix} rejects the non-numeric id with 400`, async (t) => {
					const app = createApp();
					t.after(() => app.close());

					const response = await app.inject({
						method: "GET",
						url: `/api/social-teaching-themes/abc${suffix}`,
					});

					assert.equal(response.statusCode, 400);
				});
			}
		});

		for (const suffix of ["", "/1", "/1/questions"]) {
			it(`the old route /api/catholic-social-teaching-themes${suffix} returns 404`, async (t) => {
				const app = createApp();
				t.after(() => app.close());

				const response = await app.inject({
					method: "GET",
					url: `/api/catholic-social-teaching-themes${suffix}`,
				});

				assert.equal(response.statusCode, 404);
			});
		}
	});

	describe("Commandments", () => {
		it("GET /api/commandments lists commandments in number order", async (t) => {
			await insertCommandment(2, "Second");
			await insertCommandment(1, "First");
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/commandments",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), [
				{ id: 2, number: 1, text: "First" },
				{ id: 1, number: 2, text: "Second" },
			]);
		});

		it("GET /api/commandments/:number finds by number, not id", async (t) => {
			await insertCommandment(5, "You shall not kill.");
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/commandments/5",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), {
				id: 1,
				number: 5,
				text: "You shall not kill.",
			});
		});

		it("a missing commandment returns a 404 problem response", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: "/api/commandments/3",
			});

			assert.equal(response.statusCode, 404);
			assert.equal(
				response.headers["content-type"],
				"application/problem+json; charset=utf-8",
			);
			assert.deepEqual(response.json(), {
				title: "Not Found",
				status: 404,
				detail: "Commandment 3 not found.",
			});
		});

		it("an out-of-range commandment number returns a 400 problem response", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: "/api/commandments/11",
			});

			assert.equal(response.statusCode, 400);
			assert.equal(
				response.headers["content-type"],
				"application/problem+json; charset=utf-8",
			);
			assert.deepEqual(response.json(), {
				title: "Bad Request",
				status: 400,
				detail: "params/number must be <= 10",
			});
		});

		it("questions come back camelCased and in position order", async (t) => {
			await insertCommandment(4, "Honor your father and your mother.");
			await insertQuestion(4, 2, "Second question?");
			await insertQuestion(4, 1, "First question?");
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/commandments/4/questions",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), [
				{
					id: 2,
					commandmentId: 1,
					questionPosition: 1,
					text: "First question?",
				},
				{
					id: 1,
					commandmentId: 1,
					questionPosition: 2,
					text: "Second question?",
				},
			]);
		});

		it("a Commandment with no Examination questions returns an empty array", async (t) => {
			await insertCommandment(4, "Honor your father and your mother.");
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/commandments/4/questions",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), []);
		});

		it("questions for a missing commandment are a 404", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/commandments/9/questions",
			});
			assert.equal(res.statusCode, 404);
			assert.deepEqual(res.json(), {
				title: "Not Found",
				status: 404,
				detail: "Commandment 9 not found.",
			});
		});
	});

	describe("Church precepts", () => {
		it("GET /api/church-precepts lists Church precepts with IDs in number order", async (t) => {
			await insertChurchPrecept(2, "Second");
			await insertChurchPrecept(1, "First");
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/church-precepts",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), [
				{ id: 2, number: 1, text: "First" },
				{ id: 1, number: 2, text: "Second" },
			]);
		});

		it("GET /api/church-precepts/:number returns the ID of the Church precept found by number", async (t) => {
			await insertChurchPrecept(5, "Fifth");
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/church-precepts/5",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), { id: 1, number: 5, text: "Fifth" });
		});

		it("a missing Church precept returns a 404 problem response", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/church-precepts/3",
			});
			assert.equal(res.statusCode, 404);
			assert.equal(
				res.headers["content-type"],
				"application/problem+json; charset=utf-8",
			);
			assert.deepEqual(res.json(), {
				title: "Not Found",
				status: 404,
				detail: "Church Precept 3 not found.",
			});
		});

		for (const { url, detail } of [
			{ url: "/api/church-precepts/0", detail: "params/number must be >= 1" },
			{ url: "/api/church-precepts/6", detail: "params/number must be <= 5" },
			{
				url: "/api/church-precepts/2.5",
				detail: "params/number must be integer",
			},
			{
				url: "/api/church-precepts/abc",
				detail: "params/number must be integer",
			},
			{
				url: "/api/church-precepts/0/questions",
				detail: "params/churchPreceptNumber must be >= 1",
			},
			{
				url: "/api/church-precepts/6/questions",
				detail: "params/churchPreceptNumber must be <= 5",
			},
			{
				url: "/api/church-precepts/2.5/questions",
				detail: "params/churchPreceptNumber must be integer",
			},
			{
				url: "/api/church-precepts/abc/questions",
				detail: "params/churchPreceptNumber must be integer",
			},
		]) {
			it(`GET ${url} returns a 400 problem response naming the failed rule`, async (t) => {
				const app = createApp();
				t.after(() => app.close());

				const response = await app.inject({ method: "GET", url });

				assert.equal(response.statusCode, 400);
				assert.equal(
					response.headers["content-type"],
					"application/problem+json; charset=utf-8",
				);
				assert.deepEqual(response.json(), {
					title: "Bad Request",
					status: 400,
					detail,
				});
			});
		}

		it("questions for the requested Church precept are ordered by position", async (t) => {
			await insertChurchPrecept(2, "Second");
			await insertChurchPrecept(1, "First");
			await insertChurchPreceptQuestion(2, 2, "Second question?");
			await insertChurchPreceptQuestion(
				1,
				1,
				"Another Church precept's question?",
			);
			await insertChurchPreceptQuestion(2, 1, "First question?");
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/church-precepts/2/questions",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), [
				{
					id: 3,
					churchPreceptNumber: 2,
					questionPosition: 1,
					text: "First question?",
				},
				{
					id: 1,
					churchPreceptNumber: 2,
					questionPosition: 2,
					text: "Second question?",
				},
			]);
		});

		it("a Church precept with no questions returns an empty array", async (t) => {
			await insertChurchPrecept(3, "Third");
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({
				method: "GET",
				url: "/api/church-precepts/3/questions",
			});
			assert.equal(res.statusCode, 200);
			assert.deepEqual(res.json(), []);
		});

		it("questions for a missing Church precept return the Church precept's 404 problem", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: "/api/church-precepts/3/questions",
			});

			assert.equal(response.statusCode, 404);
			assert.equal(
				response.headers["content-type"],
				"application/problem+json; charset=utf-8",
			);
			assert.deepEqual(response.json(), {
				title: "Not Found",
				status: 404,
				detail: "Church Precept 3 not found.",
			});
		});
	});

	describe("health", () => {
		it("/health is public", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const res = await app.inject({ method: "GET", url: "/health" });
			assert.equal(res.statusCode, 200);
		});
	});

	describe("security headers", () => {
		for (const { name, request } of [
			{
				name: "a health response",
				request: { method: "GET", url: "/health" },
			},
			{
				name: "an API response",
				request: { method: "GET", url: "/api/commandments" },
			},
			{
				name: "an error response",
				request: { method: "GET", url: "/nope" },
			},
			{
				name: "a CORS preflight response",
				request: {
					method: "OPTIONS",
					url: "/api/commandments",
					headers: {
						origin: "https://app.example.com",
						"access-control-request-method": "GET",
					},
				},
			},
		] as const) {
			it(`${name} carries the security policy without HSTS`, async (t) => {
				const app = createApp({
					corsAllowedOrigins: "https://app.example.com",
				});
				t.after(() => app.close());

				const response = await app.inject(request);

				assert.deepEqual(securityHeaders(response.headers), {
					"content-security-policy":
						"default-src 'none';frame-ancestors 'none'",
					"cross-origin-resource-policy": "same-origin",
					"x-content-type-options": "nosniff",
					"strict-transport-security": undefined,
				});
			});
		}
	});

	describe("CORS", () => {
		describe("with configured origins", () => {
			const corsAllowedOrigins =
				"https://app.example.com, http://localhost:5173";

			it("a preflight from a configured origin allows GET and HEAD without credentials or extra headers", async (t) => {
				const app = createApp({ corsAllowedOrigins });
				t.after(() => app.close());

				const response = await app.inject({
					method: "OPTIONS",
					url: "/api/commandments",
					headers: {
						origin: "https://app.example.com",
						"access-control-request-method": "GET",
						"access-control-request-headers": "x-custom-header",
					},
				});

				assert.equal(response.statusCode, 204);
				assert.deepEqual(corsHeaders(response.headers), {
					"access-control-allow-origin": "https://app.example.com",
					"access-control-allow-methods": "GET, HEAD",
					"access-control-allow-headers": "",
					"access-control-max-age": "600",
					"access-control-allow-credentials": undefined,
				});
			});

			it("an API response to a configured origin allows it and exposes Allow and WWW-Authenticate", async (t) => {
				const app = createApp({ corsAllowedOrigins });
				t.after(() => app.close());

				const response = await app.inject({
					method: "GET",
					url: "/api/commandments",
					headers: { origin: "https://app.example.com" },
				});

				assert.equal(response.statusCode, 200);
				assert.equal(
					response.headers["access-control-allow-origin"],
					"https://app.example.com",
				);
				assert.equal(
					response.headers["access-control-expose-headers"],
					"Allow, WWW-Authenticate",
				);
			});

			it("every origin in the comma-separated list is allowed, not only the first", async (t) => {
				const app = createApp({ corsAllowedOrigins });
				t.after(() => app.close());

				const response = await app.inject({
					method: "GET",
					url: "/health",
					headers: { origin: "http://localhost:5173" },
				});

				assert.equal(
					response.headers["access-control-allow-origin"],
					"http://localhost:5173",
				);
			});

			for (const { name, origin } of [
				{ name: "an unlisted host", origin: "https://other.example.com" },
				{
					name: "a listed host on another scheme",
					origin: "http://app.example.com",
				},
				{
					name: "a listed host on another port",
					origin: "https://app.example.com:444",
				},
				{ name: "the opaque null origin", origin: "null" },
			]) {
				it(`${name} is not allowed`, async (t) => {
					const app = createApp({ corsAllowedOrigins });
					t.after(() => app.close());

					const response = await app.inject({
						method: "GET",
						url: "/health",
						headers: { origin },
					});

					assert.equal(
						response.headers["access-control-allow-origin"],
						undefined,
					);
				});
			}
		});

		it("CORS allows no origins when none are configured", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "GET",
				url: "/health",
				headers: { origin: "https://app.example.com" },
			});

			assert.equal(response.headers["access-control-allow-origin"], undefined);
		});

		for (const { name, corsAllowedOrigins } of [
			{ name: "the null origin", corsAllowedOrigins: "null" },
			{ name: "a wildcard", corsAllowedOrigins: "*" },
			{
				name: "an origin with a path",
				corsAllowedOrigins: "https://example.com/path",
			},
			{ name: "a trailing comma", corsAllowedOrigins: "https://example.com," },
			{ name: "a non-HTTP scheme", corsAllowedOrigins: "ftp://example.com" },
			{
				name: "an origin with credentials",
				corsAllowedOrigins: "https://user@example.com",
			},
		]) {
			it(`building the app rejects CORS configuration containing ${name}`, () => {
				assert.throws(
					() => createApp({ corsAllowedOrigins }),
					/Invalid CORS_ALLOWED_ORIGINS/,
				);
			});
		}
	});

	describe("method and route handling", () => {
		it("unsupported methods on known paths return a method problem", async (t) => {
			const app = createApp();
			t.after(() => app.close());
			const res = await app.inject({
				method: "POST",
				url: "/api/commandments",
			});
			assert.equal(res.statusCode, 405);
			assert.equal(res.headers.allow, "GET, HEAD");
			assert.equal(
				res.headers["content-type"],
				"application/problem+json; charset=utf-8",
			);
			assert.equal(res.json().title, "Method Not Allowed");
			assert.equal(res.json().status, 405);
		});

		for (const url of [
			"/api/commandments",
			"/api/commandments/99",
			"/api/commandments/nope/questions",
			"/api/church-precepts",
			"/api/church-precepts/99",
			"/api/church-precepts/nope/questions",
			"/health",
		]) {
			for (const method of ["POST", "PUT", "OPTIONS"] as const) {
				it(`${method} ${url} matches a GET route pattern and returns 405 allowing GET and HEAD`, async (t) => {
					const app = createApp();
					t.after(() => app.close());

					const response = await app.inject({ method, url });

					assert.equal(response.statusCode, 405);
					assert.equal(response.headers.allow, "GET, HEAD");
					assert.match(response.json().detail, /not allowed/);
				});
			}
		}

		for (const url of [
			"/api/unknown",
			"/api/commandments/1/unknown",
			"/unknown",
			"/health/",
		]) {
			it(`POST ${url} matches no route pattern and returns 404`, async (t) => {
				const app = createApp();
				t.after(() => app.close());

				const response = await app.inject({ method: "POST", url });

				assert.equal(response.statusCode, 404);
			});
		}

		it("a path whose GET route exposes no HEAD route allows only GET", async (t) => {
			const app = createApp();
			app.route({
				method: "GET",
				url: "/get-only",
				exposeHeadRoute: false,
				handler: async () => ({}),
			});
			t.after(() => app.close());

			const response = await app.inject({ method: "POST", url: "/get-only" });

			assert.equal(response.statusCode, 405);
			assert.equal(response.headers.allow, "GET");
		});

		it("a query string does not stop a known path from returning 405", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "POST",
				url: "/api/commandments?limit=1",
			});

			assert.equal(response.statusCode, 405);
		});

		it("HEAD on a GET route returns 200 with an empty body", async (t) => {
			const app = createApp();
			t.after(() => app.close());

			const response = await app.inject({
				method: "HEAD",
				url: "/api/commandments",
			});

			assert.equal(response.statusCode, 200);
			assert.equal(response.body, "");
		});

		for (const url of ["/nope", "/api/nope"]) {
			it(`GET ${url} is a problem 404 naming the unknown route`, async (t) => {
				const app = createApp();
				t.after(() => app.close());

				const response = await app.inject({ method: "GET", url });

				assert.equal(response.statusCode, 404);
				assert.equal(
					response.headers["content-type"],
					"application/problem+json; charset=utf-8",
				);
				assert.deepEqual(response.json(), {
					title: "Not Found",
					status: 404,
					detail: `Route GET:${url} not found`,
				});
			});
		}
	});

	describe("error handling", () => {
		it("a 4xx error from Fastify or a plugin keeps its status and headers", async (t) => {
			const app = createApp();
			// Shaped like @fastify/error and http-errors: statusCode plus optional headers
			app.get("/limited", async () => {
				throw Object.assign(new Error("Rate limit exceeded"), {
					statusCode: 429,
					headers: { "retry-after": "60" },
				});
			});
			t.after(() => app.close());

			const res = await app.inject({ method: "GET", url: "/limited" });
			assert.equal(res.statusCode, 429);
			assert.equal(res.headers["retry-after"], "60");
			assert.equal(
				res.headers["content-type"],
				"application/problem+json; charset=utf-8",
			);
			assert.deepEqual(res.json(), {
				title: "Too Many Requests",
				status: 429,
				detail: "Rate limit exceeded",
			});
		});

		it("a 500 replaces the error message with a generic problem for the client", async (t) => {
			const app = createApp({ logger: false });
			app.get("/boom", async () => {
				throw new Error("password=hunter2");
			});
			t.after(() => app.close());

			const response = await app.inject({ method: "GET", url: "/boom" });

			assert.equal(response.statusCode, 500);
			assert.equal(
				response.headers["content-type"],
				"application/problem+json; charset=utf-8",
			);
			assert.deepEqual(response.json(), {
				title: "Internal Server Error",
				status: 500,
				detail: "Something went wrong.",
			});
		});

		it("a 500 logs the real error message", async (t) => {
			const lines: string[] = [];
			const app = createApp({
				logger: {
					level: "error",
					stream: { write: (line: string) => lines.push(line) },
				},
			});
			app.get("/boom", async () => {
				throw new Error("password=hunter2");
			});
			t.after(() => app.close());

			await app.inject({ method: "GET", url: "/boom" });

			assert.ok(
				lines.some((line) => line.includes("password=hunter2")),
				"the real message is in the log",
			);
		});

		it("an error with a non-error statusCode is still an unexpected 500", async (t) => {
			const app = createApp({ logger: false });
			app.get("/odd", async () => {
				throw Object.assign(new Error("internal detail"), { statusCode: 302 });
			});
			t.after(() => app.close());

			const res = await app.inject({ method: "GET", url: "/odd" });
			assert.equal(res.statusCode, 500);
			assert.deepEqual(res.json(), {
				title: "Internal Server Error",
				status: 500,
				detail: "Something went wrong.",
			});
		});

		for (const { code, status, title } of [
			{ code: "BAD_REQUEST", status: 400, title: "Bad Request" },
			{ code: "VALIDATION_ERROR", status: 400, title: "Bad Request" },
			{ code: "NOT_FOUND", status: 404, title: "Not Found" },
			{ code: "CONFLICT", status: 409, title: "Conflict" },
		] satisfies { code: ErrorCode; status: number; title: string }[]) {
			it(`an AppError with code ${code} becomes a ${status} problem response`, async (t) => {
				const app = createApp();
				app.get("/throw", async () => {
					throw new AppError(code, "Nope.");
				});
				t.after(() => app.close());

				const response = await app.inject({ method: "GET", url: "/throw" });

				assert.equal(response.statusCode, status);
				assert.equal(
					response.headers["content-type"],
					"application/problem+json; charset=utf-8",
				);
				assert.deepEqual(response.json(), { title, status, detail: "Nope." });
			});
		}

		it("an error with status instead of statusCode keeps it, as Fastify does", async (t) => {
			const app = createApp();
			app.get("/gone", async () => {
				throw Object.assign(new Error("Gone away"), { status: 410 });
			});
			t.after(() => app.close());

			const res = await app.inject({ method: "GET", url: "/gone" });
			assert.deepEqual(res.json(), {
				title: "Gone",
				status: 410,
				detail: "Gone away",
			});
		});

		it("a 4xx with no standard phrase still has a title", async (t) => {
			const app = createApp();
			app.get("/odd4xx", async () => {
				throw Object.assign(new Error("client closed"), { statusCode: 499 });
			});
			t.after(() => app.close());

			const res = await app.inject({ method: "GET", url: "/odd4xx" });
			assert.deepEqual(res.json(), {
				title: "Client Error",
				status: 499,
				detail: "client closed",
			});
		});
	});

	describe("database lifecycle", () => {
		it("an in-flight HTTP request can query PostgreSQL before shutdown closes the pool", async (t) => {
			await insertCommandment(1, "First");
			const app = createApp();
			const requestInFlight = Promise.withResolvers<void>();
			const resumeRequest = Promise.withResolvers<void>();
			let closing: Promise<void> | undefined;
			t.after(() => {
				resumeRequest.resolve();
				return closing ?? app.close();
			});

			const shutdownEvents: string[] = [];
			const endPool: (this: Pool) => Promise<void> = Pool.prototype.end;
			t.mock.method(Pool.prototype, "end", async function (this: Pool) {
				shutdownEvents.push("pool closing");
				await endPool.call(this);
				shutdownEvents.push("pool closed");
			});
			app.addHook("preHandler", async () => {
				requestInFlight.resolve();
				await resumeRequest.promise;
			});
			app.addHook("preClose", async () => {
				resumeRequest.resolve();
			});
			app.addHook("onResponse", async () => {
				shutdownEvents.push("response finished");
			});

			const address = await app.listen({ host: "127.0.0.1", port: 0 });
			const response = fetch(`${address}/api/commandments`, {
				headers: { connection: "close" },
				signal: AbortSignal.timeout(10_000),
			});
			await Promise.race([
				requestInFlight.promise,
				response.then(() =>
					assert.fail("HTTP response arrived before preHandler"),
				),
			]);
			closing = app.close();

			const [result] = await Promise.all([response, closing]);
			assert.equal(result.status, 200);
			assert.deepEqual(await result.json(), [
				{ id: 1, number: 1, text: "First" },
			]);
			assert.deepEqual(shutdownEvents, [
				"response finished",
				"pool closing",
				"pool closed",
			]);
		});

		it("boot fails fast when the database is unreachable", async () => {
			const app = createApp({
				databaseUrl: "postgres://postgres@127.0.0.1:1/nope",
			});
			await assert.rejects(async () => {
				await app.ready();
			}, /ECONNREFUSED/);
		});

		it("a pool cleanup error is logged without replacing the database boot error", async (t) => {
			const cleanupError = new Error("pool cleanup failed");
			t.mock.method(Pool.prototype, "end", async () => {
				throw cleanupError;
			});
			const lines: string[] = [];
			const app = createApp({
				databaseUrl: "postgres://postgres@127.0.0.1:1/nope",
				logger: { stream: { write: (line: string) => lines.push(line) } },
			});

			await assert.rejects(async () => {
				await app.ready();
			}, /ECONNREFUSED/);
			assert.ok(lines.some((line) => line.includes(cleanupError.message)));
		});
	});
});
