import { after, before } from "node:test";

import { buildApp } from "#src/app.ts";
import { startTestDatabase, type TestDatabase } from "./test-database.ts";

// Starts a migrated and seeded database plus the app for the enclosing describe block.
// Every GET is read-only, so the tests in a block can share them.
export function useSeededApi(
	prepare?: (database: TestDatabase) => Promise<void>,
) {
	let database: TestDatabase;
	let app: ReturnType<typeof buildApp>;

	before(async () => {
		database = await startTestDatabase({ seed: true });
		await prepare?.(database);
		app = buildApp({
			databaseUrl: database.databaseUrl,
			overview: { swagger: false, fastify: false },
		});
		await app.ready();
	});

	after(async () => {
		try {
			if (app) {
				await app.close();
			}
		} finally {
			if (database) {
				await database.stop();
			}
		}
	});

	return {
		async get(url: string) {
			const response = await app.inject({ method: "GET", url });

			return { status: response.statusCode, body: response.json() };
		},
	};
}
