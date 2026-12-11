import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadConfig } from "#src/config.ts";
import { listenWithOverview } from "#src/listen-with-overview.ts";

describe("overview URLs at startup", () => {
	for (const { name, host, overview, expected } of [
		{
			name: "logs both URLs with localhost for a wildcard listen address",
			host: "0.0.0.0",
			overview: "*",
			expected: [
				"Swagger UI: http://localhost:4321/api/documentation/",
				"Fastify overview: http://localhost:4321/fastify-overview-ui/",
			],
		},
		{
			name: "logs only the Swagger URL when Swagger is selected",
			host: "localhost",
			overview: "swagger",
			expected: ["Swagger UI: http://localhost:4321/api/documentation/"],
		},
		{
			name: "logs only the Fastify URL when Fastify overview is selected",
			host: "127.0.0.1",
			overview: "fastify",
			expected: [
				"Fastify overview: http://127.0.0.1:4321/fastify-overview-ui/",
			],
		},
		{
			name: "logs neither URL when the overview is disabled",
			host: "127.0.0.1",
			overview: "",
			expected: [],
		},
	]) {
		it(name, async () => {
			const config = loadConfig({
				DATABASE_URL: "postgres://localhost/test",
				HOST: host,
				PORT: "4321",
				API_OVERVIEW: overview,
			});
			const listening = Promise.withResolvers<string>();
			const messages: string[] = [];
			const app = {
				listen: () => listening.promise,
				log: {
					info(message: string) {
						messages.push(message);
					},
				},
			};

			const startup = listenWithOverview(app, config);

			assert.deepEqual(messages, []);
			listening.resolve(`http://${host}:4321`);
			await startup;
			assert.deepEqual(messages, expected);
		});
	}
});
