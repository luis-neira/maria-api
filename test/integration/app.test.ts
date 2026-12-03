import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";

import { applyMigrations, connect } from "@databases/pg-migrations";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { Pool } from "pg";

import { type AppOptions, buildApp } from "#src/app.ts";
import { AppError, type ErrorCode } from "#src/errors.ts";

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

	it("the Order of Penance form links to its collections", async (t) => {
		await pglite.exec(`INSERT INTO order_of_penance_preliminary_questions (question_position, text) VALUES (1, 'Question?');
	INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'Saying', 'Matthew');`);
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

		for (const link of response.json().links) {
			const collection = await app.inject({ method: "GET", url: link.href });
			assert.equal(collection.statusCode, 200, link.href);
			assert.equal(collection.json().length, 1, link.href);
		}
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

	it("Gospel saying endpoints distinguish missing sayings from empty questions and reject invalid numbers", async (t) => {
		await pglite.exec(
			"INSERT INTO order_of_penance_gospel_sayings (number, text, citation) VALUES (1, 'First', 'Matthew')",
		);
		const app = createApp();
		t.after(() => app.close());
		const base = "/api/order-of-penance/gospel-sayings";
		const empty = await app.inject({
			method: "GET",
			url: `${base}/1/questions`,
		});
		assert.equal(empty.statusCode, 200);
		assert.deepEqual(empty.json(), []);

		for (const suffix of ["", "/questions"]) {
			for (const number of ["0", "-1", "2.5", "abc", "2147483648"]) {
				const response = await app.inject({
					method: "GET",
					url: `${base}/${number}${suffix}`,
				});
				assert.equal(response.statusCode, 400, `${number}${suffix}`);
			}

			for (const number of ["4"]) {
				const response = await app.inject({
					method: "GET",
					url: `${base}/${number}${suffix}`,
				});
				assert.equal(response.statusCode, 404, `${number}${suffix}`);
			}
		}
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

	it("/health is public", async (t) => {
		const app = createApp();
		t.after(() => app.close());

		const res = await app.inject({ method: "GET", url: "/health" });
		assert.equal(res.statusCode, 200);
	});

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

	it("themes and questions are retrieved by ID and listed in order", async (t) => {
		await pglite.exec(`INSERT INTO social_teaching_themes (title, "order") VALUES ('Second', 2), ('First', 1);
	INSERT INTO social_teaching_theme_questions (social_teaching_theme_id, question_position, text) VALUES (1, 2, 'Second?'), (1, 1, 'First?');`);
		const app = createApp();
		t.after(() => app.close());
		const list = await app.inject({
			method: "GET",
			url: "/api/social-teaching-themes",
		});
		assert.deepEqual(list.json(), [
			{ id: 2, title: "First", order: 1 },
			{ id: 1, title: "Second", order: 2 },
		]);
		const detail = await app.inject({
			method: "GET",
			url: "/api/social-teaching-themes/1",
		});
		assert.equal(detail.statusCode, 200);
		assert.deepEqual(detail.json(), { id: 1, title: "Second", order: 2 });
		const questions = await app.inject({
			method: "GET",
			url: "/api/social-teaching-themes/1/questions",
		});
		assert.deepEqual(questions.json(), [
			{ id: 2, socialTeachingThemeId: 1, questionPosition: 1, text: "First?" },
			{ id: 1, socialTeachingThemeId: 1, questionPosition: 2, text: "Second?" },
		]);
		const empty = await app.inject({
			method: "GET",
			url: "/api/social-teaching-themes/2/questions",
		});
		assert.deepEqual(empty.json(), []);
		for (const suffix of ["", "/questions"]) {
			const missing = await app.inject({
				method: "GET",
				url: `/api/social-teaching-themes/999${suffix}`,
			});
			assert.equal(missing.statusCode, 404);
			assert.equal(
				missing.json().detail,
				"Social Teaching theme 999 not found.",
			);
			assert.equal(
				(
					await app.inject({
						method: "GET",
						url: `/api/social-teaching-themes/abc${suffix}`,
					})
				).statusCode,
				400,
			);
		}
	});

	it("the old Catholic Social Teaching routes are unavailable", async (t) => {
		const app = createApp();
		t.after(() => app.close());

		for (const suffix of ["", "/1", "/1/questions"]) {
			const response = await app.inject({
				method: "GET",
				url: `/api/catholic-social-teaching-themes${suffix}`,
			});
			assert.equal(response.statusCode, 404);
		}
	});

	it("health responses carry the security policy", async (t) => {
		const app = createApp();
		t.after(() => app.close());

		const res = await app.inject({ method: "GET", url: "/health" });
		assert.equal(
			res.headers["content-security-policy"],
			"default-src 'none';frame-ancestors 'none'",
		);
		assert.equal(res.headers["cross-origin-resource-policy"], "same-origin");
		assert.equal(res.headers["x-content-type-options"], "nosniff");
		assert.equal(res.headers["strict-transport-security"], undefined);
	});

	it("API, error, and preflight responses carry the security policy", async (t) => {
		const origin = "https://app.example.com";
		const app = createApp({ corsAllowedOrigins: origin });
		t.after(() => app.close());

		const responses = [
			await app.inject({ method: "GET", url: "/api/commandments" }),
			await app.inject({ method: "GET", url: "/nope" }),
			await app.inject({
				method: "OPTIONS",
				url: "/api/commandments",
				headers: { origin, "access-control-request-method": "GET" },
			}),
		];
		assert.deepEqual(
			responses.map((response) => response.statusCode),
			[200, 404, 204],
		);

		for (const response of responses) {
			assert.equal(
				response.headers["content-security-policy"],
				"default-src 'none';frame-ancestors 'none'",
			);
			assert.equal(
				response.headers["cross-origin-resource-policy"],
				"same-origin",
			);
			assert.equal(response.headers["x-content-type-options"], "nosniff");
			assert.equal(response.headers["strict-transport-security"], undefined);
		}

		assert.equal(responses[2].headers["access-control-allow-origin"], origin);
	});

	it("CORS permits configured browser origins and preflights without credentials", async (t) => {
		const app = createApp({
			corsAllowedOrigins: "https://app.example.com, http://localhost:5173",
		});
		t.after(() => app.close());
		const origin = "https://app.example.com";
		const preflight = await app.inject({
			method: "OPTIONS",
			url: "/api/commandments",
			headers: {
				origin,
				"access-control-request-method": "GET",
				"access-control-request-headers": "x-custom-header",
			},
		});
		assert.equal(preflight.statusCode, 204);
		assert.equal(preflight.headers["access-control-allow-origin"], origin);
		assert.equal(
			preflight.headers["access-control-allow-methods"],
			"GET, HEAD",
		);
		assert.equal(preflight.headers["access-control-allow-headers"], "");
		assert.equal(preflight.headers["access-control-max-age"], "600");
		assert.equal(
			preflight.headers["access-control-allow-credentials"],
			undefined,
		);
		const publicResponse = await app.inject({
			method: "GET",
			url: "/api/commandments",
			headers: { origin },
		});
		assert.equal(publicResponse.statusCode, 200);
		assert.equal(publicResponse.headers["access-control-allow-origin"], origin);
		assert.equal(
			publicResponse.headers["access-control-expose-headers"],
			"Allow, WWW-Authenticate",
		);
		const health = await app.inject({
			method: "GET",
			url: "/health",
			headers: { origin: "http://localhost:5173" },
		});
		assert.equal(
			health.headers["access-control-allow-origin"],
			"http://localhost:5173",
		);

		for (const rejected of [
			"https://other.example.com",
			"http://app.example.com",
			"https://app.example.com:444",
			"null",
		]) {
			const res = await app.inject({
				method: "GET",
				url: "/health",
				headers: { origin: rejected },
			});
			assert.equal(
				res.headers["access-control-allow-origin"],
				undefined,
				rejected,
			);
		}
	});

	it("CORS defaults to no allowed origins and rejects invalid configuration", async (t) => {
		const app = createApp();
		t.after(() => app.close());
		const res = await app.inject({
			method: "GET",
			url: "/health",
			headers: { origin: "https://app.example.com" },
		});
		assert.equal(res.headers["access-control-allow-origin"], undefined);

		for (const invalid of [
			"null",
			"*",
			"https://example.com/path",
			"https://example.com,",
			"ftp://example.com",
			"https://user@example.com",
		]) {
			assert.throws(
				() => createApp({ corsAllowedOrigins: invalid }),
				/Invalid CORS_ALLOWED_ORIGINS/,
			);
		}
	});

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

	it("method responses respect route patterns", async (t) => {
		const app = createApp();
		t.after(() => app.close());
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
				const res = await app.inject({ method, url });
				assert.equal(res.statusCode, 405, `${method} ${url}`);
				assert.equal(res.headers.allow, "GET, HEAD");
				assert.match(res.json().detail, /not allowed/);
			}
		}
		for (const url of [
			"/api/unknown",
			"/api/commandments/1/unknown",
			"/unknown",
			"/health/",
		]) {
			const res = await app.inject({ method: "POST", url });
			assert.equal(res.statusCode, 404, url);
		}
		const query = await app.inject({
			method: "POST",
			url: "/api/commandments?limit=1",
		});
		assert.equal(query.statusCode, 405);
		const head = await app.inject({
			method: "HEAD",
			url: "/api/commandments",
		});
		assert.equal(head.statusCode, 200);
		assert.equal(head.body, "");
	});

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

	it("a missing commandment is a 404, an out-of-range number is a 400", async (t) => {
		const app = createApp();
		t.after(() => app.close());

		const missing = await app.inject({
			method: "GET",
			url: "/api/commandments/3",
		});
		assert.equal(missing.statusCode, 404);
		assert.equal(
			missing.headers["content-type"],
			"application/problem+json; charset=utf-8",
		);
		assert.deepEqual(missing.json(), {
			title: "Not Found",
			status: 404,
			detail: "Commandment 3 not found.",
		});

		const outOfRange = await app.inject({
			method: "GET",
			url: "/api/commandments/11",
		});
		assert.equal(outOfRange.statusCode, 400);
		assert.equal(
			outOfRange.headers["content-type"],
			"application/problem+json; charset=utf-8",
		);
		assert.deepEqual(outOfRange.json(), {
			title: "Bad Request",
			status: 400,
			detail: "params/number must be <= 10",
		});
	});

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

	it("an invalid Church precept number returns a 400 problem response", async (t) => {
		const app = createApp();
		t.after(() => app.close());

		for (const [number, validation] of [
			["0", "must be >= 1"],
			["6", "must be <= 5"],
			["2.5", "must be integer"],
			["abc", "must be integer"],
		]) {
			for (const [url, parameter] of [
				[`/api/church-precepts/${number}`, "number"],
				[`/api/church-precepts/${number}/questions`, "churchPreceptNumber"],
			]) {
				const res = await app.inject({ method: "GET", url });
				assert.equal(res.statusCode, 400, url);
				assert.equal(
					res.headers["content-type"],
					"application/problem+json; charset=utf-8",
					url,
				);
				assert.deepEqual(res.json(), {
					title: "Bad Request",
					status: 400,
					detail: `params/${parameter} ${validation}`,
				});
			}
		}
	});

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

	it("a missing Church precept yields the same 404 problem for its detail and questions", async (t) => {
		const app = createApp();
		t.after(() => app.close());

		const precept = await app.inject({
			method: "GET",
			url: "/api/church-precepts/3",
		});
		const questions = await app.inject({
			method: "GET",
			url: "/api/church-precepts/3/questions",
		});
		assert.equal(questions.statusCode, 404);
		assert.equal(
			questions.headers["content-type"],
			"application/problem+json; charset=utf-8",
		);
		assert.deepEqual(questions.json(), precept.json());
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
			{ id: 2, commandmentId: 1, questionPosition: 1, text: "First question?" },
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

	it("a route that does not exist is a problem 404", async (t) => {
		const app = createApp();
		t.after(() => app.close());

		for (const url of ["/nope", "/api/nope"]) {
			const res = await app.inject({ method: "GET", url });
			assert.equal(res.statusCode, 404, url);
			assert.equal(
				res.headers["content-type"],
				"application/problem+json; charset=utf-8",
				url,
			);
			assert.deepEqual(res.json(), {
				title: "Not Found",
				status: 404,
				detail: `Route GET:${url} not found`,
			});
		}
	});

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

	it("a 500 hides its message from the client and logs it", async (t) => {
		const lines: string[] = [];
		const app = createApp({
			logger: {
				level: "error",
				stream: {
					write: (line: string) => {
						lines.push(line);
					},
				},
			},
		});
		app.get("/boom", async () => {
			throw new Error("password=hunter2");
		});
		t.after(() => app.close());

		const res = await app.inject({ method: "GET", url: "/boom" });
		assert.equal(res.statusCode, 500);
		assert.equal(
			res.headers["content-type"],
			"application/problem+json; charset=utf-8",
		);
		assert.deepEqual(res.json(), {
			title: "Internal Server Error",
			status: 500,
			detail: "Something went wrong.",
		});
		assert.ok(!res.body.includes("hunter2"));
		assert.ok(
			lines.some((l) => l.includes("password=hunter2")),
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

	it("each AppError code maps to its status", async (t) => {
		const app = createApp();
		app.get<{ Params: { code: ErrorCode } }>(
			"/throw/:code",
			async (request) => {
				throw new AppError(request.params.code, "Nope.");
			},
		);
		t.after(() => app.close());

		const expected: [ErrorCode, number, string][] = [
			["BAD_REQUEST", 400, "Bad Request"],
			["VALIDATION_ERROR", 400, "Bad Request"],
			["NOT_FOUND", 404, "Not Found"],
			["CONFLICT", 409, "Conflict"],
		];
		for (const [code, status, title] of expected) {
			const res = await app.inject({ method: "GET", url: `/throw/${code}` });
			assert.equal(
				res.headers["content-type"],
				"application/problem+json; charset=utf-8",
				code,
			);
			assert.deepEqual(res.json(), { title, status, detail: "Nope." }, code);
		}
	});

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
