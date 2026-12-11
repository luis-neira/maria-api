import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { createInterface } from "node:readline";
import { describe, it } from "node:test";

import { startTestDatabase } from "./helpers/test-database.ts";

describe("server listen address", () => {
	it("logs the overview URLs only after an enabled startup", {
		timeout: 20000,
	}, async (t) => {
		const database = await startTestDatabase();
		t.after(() => database.stop());

		for (const scenario of [
			{
				host: "localhost",
				overview: "*",
				expectedHost: "localhost",
				swagger: true,
				fastify: true,
			},
			{
				host: "0.0.0.0",
				overview: "*",
				expectedHost: "localhost",
				swagger: true,
				fastify: true,
			},
			{
				host: "127.0.0.1",
				overview: "*",
				expectedHost: "127.0.0.1",
				swagger: true,
				fastify: true,
			},
			{
				host: "127.0.0.1",
				overview: "swagger",
				expectedHost: "127.0.0.1",
				swagger: true,
				fastify: false,
			},
			{
				host: "127.0.0.1",
				overview: "fastify",
				expectedHost: "127.0.0.1",
				swagger: false,
				fastify: true,
			},
			{
				host: "127.0.0.1",
				overview: "",
				expectedHost: undefined,
				swagger: false,
				fastify: false,
			},
		]) {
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
					HOST: scenario.host,
					PORT: String(address.port),
					FASTIFY_OVERVIEW: scenario.overview,
				},
				stdio: ["ignore", "pipe", "pipe"],
			});
			let output = "";
			server.stdout.setEncoding("utf8");
			server.stdout.on("data", (chunk: string) => {
				output += chunk;
			});
			t.after(() => {
				if (server.exitCode === null && server.signalCode === null) {
					server.kill("SIGTERM");
				}
			});
			const lines = createInterface({ input: server.stdout });
			for await (const line of lines) {
				const entry = JSON.parse(line);

				if (
					entry.msg?.startsWith(
						scenario.fastify
							? "Fastify overview:"
							: scenario.swagger
								? "Swagger UI:"
								: "Server listening at",
					)
				) {
					break;
				}
			}

			const exit = once(server, "exit");
			server.kill("SIGTERM");
			await exit;
			const docs = output
				.trim()
				.split("\n")
				.map((line) => JSON.parse(line).msg)
				.filter((message) => message?.startsWith("Swagger UI:"));
			assert.deepEqual(
				docs,
				scenario.swagger
					? [
							`Swagger UI: http://${scenario.expectedHost}:${address.port}/api/documentation/`,
						]
					: [],
			);
			const overview = output
				.trim()
				.split("\n")
				.map((line) => JSON.parse(line).msg)
				.filter((message) => message?.startsWith("Fastify overview:"));
			assert.deepEqual(
				overview,
				scenario.fastify
					? [
							`Fastify overview: http://${scenario.expectedHost}:${address.port}/fastify-overview-ui/`,
						]
					: [],
			);
		}
	});

	it("serves health and rejects an unresolvable listen host", {
		timeout: 15000,
	}, async (t) => {
		const database = await startTestDatabase();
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
			for await (const line of lines) {
				const entry = JSON.parse(line);

				if (entry.msg?.startsWith("Server listening at")) {
					return entry.msg;
				}
			}

			throw new Error("Server exited before listening");
		})();
		const message = await Promise.race([
			startup,
			new Promise<never>((_, reject) => {
				const timer = setTimeout(
					() => reject(new Error("Server startup timed out")),
					10000,
				);
				t.after(() => clearTimeout(timer));
			}),
		]);

		assert.match(message, /^Server listening at http:\/\//);
		const response = await fetch(`http://127.0.0.1:${address.port}/health`);
		assert.equal(response.status, 200);
		assert.deepEqual(await response.json(), {
			status: "pass",
			checks: { database: { status: "pass" } },
		});

		const invalid = spawn(process.execPath, ["src/server.ts"], {
			env: {
				...process.env,
				DATABASE_URL: database.databaseUrl,
				HOST: "256.256.256.256",
				PORT: String(address.port),
				FASTIFY_OVERVIEW: "*",
			},
			stdio: ["ignore", "pipe", "pipe"],
		});
		t.after(() => {
			if (invalid.exitCode === null && invalid.signalCode === null) {
				invalid.kill("SIGTERM");
			}
		});
		let output = "";
		invalid.stdout.setEncoding("utf8");
		invalid.stdout.on("data", (chunk: string) => {
			output += chunk;
		});
		const [code] = await once(invalid, "exit");
		assert.equal(code, 1);
		assert.match(output, /ENOTFOUND/);
		assert.doesNotMatch(output, /Swagger UI:/);
		assert.doesNotMatch(output, /Fastify overview:/);
	});
});
