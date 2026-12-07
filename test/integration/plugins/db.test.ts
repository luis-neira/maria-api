import assert from "node:assert/strict";
import { createServer, type Socket } from "node:net";
import { describe, it } from "node:test";

import { buildApp } from "#src/app.ts";
import { startTestDatabase } from "../helpers/test-database.ts";

describe("db plugin", () => {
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
				enableOverview: false,
			});
			t.after(() => app.close());

			await assert.rejects(async () => app.ready(), {
				message: "Database connectionString must be a non-empty string",
			});
		});
	}

	it("fails app boot when the database cannot be reached", async () => {
		const database = await startTestDatabase();
		const { databaseUrl } = database;
		await database.stop();
		const app = buildApp({ databaseUrl, enableOverview: false });

		await assert.rejects(async () => app.ready(), { code: "ECONNREFUSED" });
		await app.close();
	});

	it("reports the database unhealthy once it stops answering", async (t) => {
		const database = await startTestDatabase();
		const app = buildApp({
			databaseUrl: database.databaseUrl,
			enableOverview: false,
		});
		t.after(() => app.close());
		await app.ready();
		assert.equal(await app.checkDatabaseHealth(), true);

		await database.stop();
		const response = await app.inject({ url: "/health" });

		assert.equal(response.statusCode, 503);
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
			enableOverview: false,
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
			enableOverview: false,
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
