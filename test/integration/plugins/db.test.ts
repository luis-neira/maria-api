import assert from "node:assert/strict";
import { connect, createServer, type Socket } from "node:net";
import { describe, it } from "node:test";
import { setTimeout as delay } from "node:timers/promises";

import { sql } from "kysely";

import { buildApp } from "#src/app.ts";
import { startHealthProbeFixture } from "../helpers/health-probe-fixture.ts";
import { startTestDatabase } from "../helpers/test-database.ts";

describe("db plugin", () => {
	it("closes the connection opened at startup when the app closes", async (t) => {
		const database = await startHealthProbeFixture();
		const app = buildApp({
			databaseUrl: database.databaseUrl,
			overview: { swagger: false, fastify: false },
		});
		t.after(async () => {
			try {
				await app.close();
			} finally {
				await database.stop();
			}
		});
		await app.ready();
		const connectionClosed = database.waitForConnectionClose();

		await Promise.all([connectionClosed, app.close()]);
	});

	for (const [name, value] of [
		["missing", undefined],
		["null", null],
		["non-string", 42],
		["empty", ""],
		["whitespace-only", " \t\n"],
	] as const) {
		it(`rejects a ${name} connection string at boot`, async (t) => {
			const app = buildApp({
				databaseUrl: value as string,
				overview: { swagger: false, fastify: false },
			});
			t.after(() => app.close());

			await assert.rejects(async () => app.ready(), {
				message: "Database connectionString must be a non-empty string",
			});
		});
	}

	it("fails app boot when the database cannot be reached", async (t) => {
		const database = await startHealthProbeFixture();
		const { databaseUrl } = database;
		await database.stop();
		const app = buildApp({
			databaseUrl,
			overview: { swagger: false, fastify: false },
		});
		t.after(() => app.close());

		await assert.rejects(async () => app.ready(), { code: "ECONNREFUSED" });
	});

	it("reports the database unhealthy once it stops answering", async (t) => {
		const database = await startTestDatabase();
		const app = buildApp({
			databaseUrl: database.databaseUrl,
			overview: { swagger: false, fastify: false },
		});
		t.after(() => app.close());
		app.addHook("preSerialization", async (_request, _reply, payload) => ({
			...(payload as object),
			unexpected: true,
		}));
		await app.ready();
		assert.equal(await app.checkDatabaseHealth(), true);

		await database.stop();
		const response = await app.inject({ url: "/health" });

		assert.equal(response.statusCode, 503);
		assert.equal(response.headers["cache-control"], "no-store");
		assert.deepEqual(response.json(), {
			status: "fail",
			checks: { database: { status: "fail" } },
		});
	});

	it("shares one probe between concurrent health checks", async (t) => {
		const database = await startTestDatabase();
		t.after(() => database.stop());
		const app = buildApp({
			databaseUrl: database.databaseUrl,
			overview: { swagger: false, fastify: false },
		});
		t.after(() => app.close());
		await app.ready();

		const first = app.checkDatabaseHealth();
		const second = app.checkDatabaseHealth();

		assert.equal(first, second);
		assert.deepEqual(await Promise.all([first, second]), [true, true]);
		assert.notEqual(app.checkDatabaseHealth(), first);
	});

	it("reports unhealthy within the deadline when the database accepts connections but never answers", async (t) => {
		const database = await startTestDatabase();
		const app = buildApp({
			databaseUrl: database.databaseUrl,
			overview: { swagger: false, fastify: false },
		});
		await app.ready();
		await database.stop();
		// Same address no longer answers; a silent listener replaces it
		const sockets: Socket[] = [];
		const silent = createServer((socket) => {
			sockets.push(socket);
			socket.resume();
		});
		const port = Number(new URL(database.databaseUrl).port);
		await new Promise<void>((resolve) =>
			silent.listen(port, "127.0.0.1", resolve),
		);
		t.after(() => {
			for (const socket of sockets) {
				socket.destroy();
			}

			silent.close();
		});
		t.after(() => app.close());

		const startedAt = Date.now();
		const healthy = await app.checkDatabaseHealth();

		assert.equal(healthy, false);
		assert.ok(Date.now() - startedAt < 3000);
	});
});

describe("database startup deadline", () => {
	it("fails startup when a server accepts a connection but does not answer", async (t) => {
		const sockets: Socket[] = [];
		const server = createServer((socket) => {
			sockets.push(socket);
			socket.resume();
		});
		await new Promise<void>((resolve) =>
			server.listen(0, "127.0.0.1", resolve),
		);
		t.after(() => {
			for (const socket of sockets) {
				socket.destroy();
			}

			server.close();
		});
		const address = server.address();
		assert.ok(address && typeof address !== "string");
		const app = buildApp({
			databaseUrl: `postgres://postgres@127.0.0.1:${address.port}/postgres?sslmode=disable`,
			overview: { swagger: false, fastify: false },
		});
		t.after(() => app.close());
		const result = await Promise.race([
			app.ready().then(
				() => "ready",
				() => "failed",
			),
			delay(2500).then(() => "timed out"),
		]);
		assert.equal(result, "failed");
	});
});

describe("database deadlines", () => {
	it("bounds pool acquisition and shares a pending health probe until it settles", async (t) => {
		const database = await startHealthProbeFixture();
		const app = buildApp({
			databaseUrl: database.databaseUrl,
			overview: { swagger: false, fastify: false },
			databaseOptions: { poolMax: "1", connectionTimeoutMs: "1200" },
		});
		let release: (() => void) | undefined;
		let task: Promise<void> | undefined;
		t.after(async () => {
			try {
				release?.();
				await task;
			} finally {
				try {
					await app.close();
				} finally {
					await database.stop();
				}
			}
		});
		await app.ready();
		let acquired!: () => void;
		const holding = new Promise<void>((resolve) => {
			release = resolve;
		});
		const ready = new Promise<void>((resolve) => {
			acquired = resolve;
		});
		task = app.db.connection().execute(async () => {
			acquired();
			await holding;
		});
		await Promise.race([ready, task]);
		const first = app.checkDatabaseHealth();
		// Queue both acquisitions so their deadlines overlap while the pool is full.
		const timedOut = assert.rejects(
			sql`select 1`.execute(app.db),
			/timeout exceeded when trying to connect/,
		);
		const health = first.then((healthy) => {
			assert.equal(healthy, false);
			assert.equal(app.checkDatabaseHealth(), first);
		});
		await Promise.all([health, timedOut]);
		release?.();
		await task;
		assert.equal(await app.checkDatabaseHealth(), true);
	});

	it("fails startup when the connected server stops answering the startup query", async (t) => {
		const database = await startTestDatabase();
		const sockets = new Set<Socket>();
		let silent = false;
		const proxy = createServer((client) => {
			const upstream = connect(
				Number(new URL(database.databaseUrl).port),
				"127.0.0.1",
			);
			sockets.add(client);
			sockets.add(upstream);
			client.on("data", (data) => {
				if (data[0] === 81) {
					silent = true;
				}

				upstream.write(data);
			});
			upstream.on("data", (data) => {
				if (!silent) {
					client.write(data);
				}
			});
			client.on("close", () => {
				sockets.delete(client);
				upstream.destroy();
			});
			upstream.on("close", () => {
				sockets.delete(upstream);
				client.destroy();
			});
		});
		await new Promise<void>((resolve) => proxy.listen(0, "127.0.0.1", resolve));
		const address = proxy.address();
		assert.ok(address && typeof address !== "string");
		const app = buildApp({
			databaseUrl: `postgres://postgres@127.0.0.1:${address.port}/postgres?sslmode=disable`,
			overview: { swagger: false, fastify: false },
			databaseOptions: { statementTimeoutMs: "100", queryTimeoutMs: "250" },
		});
		t.after(async () => {
			for (const socket of sockets) {
				socket.destroy();
			}

			proxy.close();
			await app.close();
			await database.stop();
		});
		await assert.rejects(async () => app.ready(), /Query read timeout/);
	});

	it("discards a connection after a silent query and recovers with a new connection", async (t) => {
		const database = await startTestDatabase();
		t.after(() => database.stop());
		let silent = false;
		const sockets = new Set<Socket>();
		const proxy = createServer((client) => {
			const upstream = connect(
				Number(new URL(database.databaseUrl).port),
				"127.0.0.1",
			);
			sockets.add(client);
			sockets.add(upstream);
			client.on("close", () => {
				sockets.delete(client);
				upstream.destroy();
			});
			upstream.on("close", () => {
				sockets.delete(upstream);
				client.destroy();
			});
			client.pipe(upstream);
			upstream.on("data", (data) => {
				if (!silent) {
					client.write(data);
				}
			});
		});
		await new Promise<void>((resolve) => proxy.listen(0, "127.0.0.1", resolve));
		t.after(() => {
			for (const socket of sockets) {
				socket.destroy();
			}

			proxy.close();
		});
		const address = proxy.address();
		assert.ok(address && typeof address !== "string");
		const app = buildApp({
			databaseUrl: `postgres://postgres@127.0.0.1:${address.port}/postgres?sslmode=disable`,
			overview: { swagger: false, fastify: false },
			databaseOptions: {
				poolMax: "1",
				statementTimeoutMs: "100",
				queryTimeoutMs: "250",
			},
		});
		t.after(() => app.close());
		await app.ready();
		silent = true;
		await assert.rejects(sql`select 1`.execute(app.db), /Query read timeout/);
		silent = false;
		assert.equal(
			(await sql<{ value: number }>`select 1 as value`.execute(app.db)).rows[0]
				?.value,
			1,
		);
	});

	for (const [name, options] of [
		["zero pool size", { poolMax: "0" }],
		["invalid acquisition timeout", { connectionTimeoutMs: "1.5" }],
		["invalid statement timeout", { statementTimeoutMs: "-1" }],
		["invalid query deadline", { queryTimeoutMs: "" }],
		[
			"statement timeout not shorter than query deadline",
			{ statementTimeoutMs: "5000" },
		],
	] as const) {
		it(`rejects ${name} at startup`, async (t) => {
			const app = buildApp({
				databaseUrl: "postgres://localhost/test",
				overview: { swagger: false, fastify: false },
				databaseOptions: options,
			});
			t.after(() => app.close());
			await assert.rejects(async () => app.ready(), /DATABASE_/);
		});
	}
});

describe("database URL timeout settings", () => {
	for (const parameter of ["statement_timeout", "query_timeout"]) {
		it(`rejects ${parameter} in the connection URL`, async (t) => {
			const app = buildApp({
				databaseUrl: `postgres://localhost/test?${parameter}=0`,
				overview: { swagger: false, fastify: false },
			});
			t.after(() => app.close());
			await assert.rejects(async () => app.ready(), /not DATABASE_URL/);
		});
	}
});
