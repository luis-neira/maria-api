import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { createInterface } from "node:readline";
import { describe, it } from "node:test";

import { startHealthProbeFixture } from "./helpers/health-probe-fixture.ts";

describe("server listen address", () => {
	it("logs overview URLs after listening, serves health, and rejects an unresolvable host", {
		timeout: 15000,
	}, async (t) => {
		const database = await startHealthProbeFixture();
		t.after(() => database.stop());

		const reservation = createServer();
		reservation.listen(0, "127.0.0.1");
		await once(reservation, "listening");
		const address = reservation.address();
		assert.ok(address && typeof address !== "string");
		await new Promise<void>((resolve, reject) =>
			reservation.close((err) => (err ? reject(err) : resolve())),
		);

		const server = spawn(process.execPath, ["src/server.ts"], {
			env: {
				...process.env,
				DATABASE_URL: database.databaseUrl,
				HOST: "0.0.0.0",
				PORT: String(address.port),
				API_OVERVIEW: "*",
				FASTIFY_TREE: "",
			},
			stdio: ["ignore", "pipe", "pipe"],
		});
		t.after(async () => {
			if (server.exitCode === null && server.signalCode === null) {
				server.kill("SIGTERM");
				await once(server, "exit");
			}
		});
		const lines = createInterface({ input: server.stdout });
		const startup = (async () => {
			const messages: string[] = [];

			for await (const line of lines) {
				const entry = JSON.parse(line);

				if (
					(messages.length === 0 &&
						entry.msg?.startsWith("Server listening at")) ||
					entry.msg?.startsWith("Swagger UI:") ||
					entry.msg?.startsWith("Fastify overview:")
				) {
					messages.push(entry.msg);
				}

				if (entry.msg?.startsWith("Fastify overview:")) {
					return messages;
				}
			}

			throw new Error("Server exited before logging the overview URLs");
		})();
		const invalid = spawn(process.execPath, ["src/server.ts"], {
			env: {
				...process.env,
				DATABASE_URL: database.databaseUrl,
				HOST: "256.256.256.256",
				PORT: String(address.port),
				API_OVERVIEW: "*",
			},
			stdio: ["ignore", "pipe", "pipe"],
		});
		t.after(async () => {
			if (invalid.exitCode === null && invalid.signalCode === null) {
				invalid.kill("SIGTERM");
				await invalidClosed;
			}
		});
		let output = "";
		invalid.stdout.setEncoding("utf8");
		invalid.stdout.on("data", (chunk: string) => {
			output += chunk;
		});
		const invalidClosed = once(invalid, "close");
		const [[listenMessage, ...overviewMessages], invalidResult] =
			await Promise.all([
				Promise.race([
					startup,
					new Promise<never>((_, reject) => {
						const timer = setTimeout(
							() => reject(new Error("Server startup timed out")),
							10000,
						);
						t.after(() => clearTimeout(timer));
					}),
				]),
				invalidClosed,
			]);

		assert.match(listenMessage, /^Server listening at http:\/\//);
		assert.deepEqual(overviewMessages, [
			`Swagger UI: http://localhost:${address.port}/api/documentation/`,
			`Fastify overview: http://localhost:${address.port}/fastify-overview-ui/`,
		]);
		const response = await fetch(`http://127.0.0.1:${address.port}/health`);
		assert.equal(response.status, 200);
		assert.deepEqual(await response.json(), {
			status: "pass",
			checks: { database: { status: "pass" } },
		});

		const [code] = invalidResult;
		assert.equal(code, 1);
		assert.match(output, /ENOTFOUND/);
		assert.doesNotMatch(output, /Swagger UI:/);
		assert.doesNotMatch(output, /Fastify overview:/);
	});
});
