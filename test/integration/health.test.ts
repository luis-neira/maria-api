import assert from "node:assert/strict";
import { once } from "node:events";
import { createConnection, createServer, type Socket } from "node:net";
import { describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

import { buildApp } from "#src/app.ts";

describe("health", () => {
	it("health reports an interrupted database and recovers on the same instance", async (t) => {
		const db = new PGlite();
		const postgres = new PGLiteSocketServer({ db, port: 0 });
		await postgres.start();
		t.after(async () => {
			await postgres.stop();
			await db.close();
		});

		const databasePort = Number(
			new URL(`tcp://${postgres.getServerConn()}`).port,
		);
		const sockets = new Set<Socket>();
		let available = true;
		let stalled = false;
		const proxy = createServer((client) => {
			if (!available) {
				client.destroy();

				return;
			}

			const upstream = createConnection(databasePort, "127.0.0.1");
			sockets.add(client);
			client.on("close", () => sockets.delete(client));
			client.on("error", () => upstream.destroy());
			upstream.on("error", () => client.destroy());
			client.on("close", () => upstream.destroy());
			client.on("data", (data) => {
				if (!stalled) {
					upstream.write(data);
				}
			});
			upstream.pipe(client);
		}).listen(0, "127.0.0.1");
		await once(proxy, "listening");
		t.after(() => proxy[Symbol.asyncDispose]());
		const address = proxy.address();
		assert.ok(address && typeof address !== "string");
		const app = buildApp({
			databaseUrl: `postgres://postgres@127.0.0.1:${address.port}/postgres?sslmode=disable`,
			enableOverview: false,
		});
		t.after(() => app.close());

		async function waitForDisconnected() {
			const deadline = performance.now() + 5000;
			while (postgres.getStats().activeConnections > 0) {
				assert.ok(
					performance.now() < deadline,
					"database socket did not close",
				);
				await new Promise<void>((resolve) => setImmediate(resolve));
			}
		}

		assert.equal((await app.inject({ url: "/health" })).statusCode, 200);
		available = false;
		for (const socket of sockets) {
			socket.destroy();
		}

		const failed = await app.inject({ url: "/health" });
		assert.equal(failed.statusCode, 503);
		assert.deepEqual(failed.json(), {
			status: "fail",
			checks: { database: { status: "fail" } },
		});
		assert.match(String(failed.headers["content-type"]), /^application\/json/);
		assert.equal(failed.headers["cache-control"], "no-store");

		await waitForDisconnected();
		available = true;
		const recovered = await app.inject({ url: "/health" });
		assert.equal(recovered.statusCode, 200);
		assert.deepEqual(recovered.json(), {
			status: "pass",
			checks: { database: { status: "pass" } },
		});
		stalled = true;
		const timedOut = await app.inject({ url: "/health" });
		assert.equal(timedOut.statusCode, 503);
		assert.deepEqual(timedOut.json(), {
			status: "fail",
			checks: { database: { status: "fail" } },
		});
		await waitForDisconnected();
		stalled = false;
		assert.equal((await app.inject({ url: "/health" })).statusCode, 200);
	});
});
