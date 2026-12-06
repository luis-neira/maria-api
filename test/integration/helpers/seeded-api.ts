import { after, before } from "node:test";

import { buildApp } from "#src/app.ts";
import { startTestDatabase, type TestDatabase } from "./test-database.ts";

// Starts a migrated and seeded database plus the app for the enclosing describe block.
// Every GET is read-only, so the tests in a block can share them.
export function useSeededApi() {
	let database: TestDatabase;
	let app: ReturnType<typeof buildApp>;

	before(async () => {
		database = await startTestDatabase({ seed: true });
		app = buildApp({
			databaseUrl: database.databaseUrl,
			enableOverview: false,
		});
		await app.ready();
	});

	after(async () => {
		await app.close();
		await database.stop();
	});

	return {
		async get(url: string) {
			const response = await app.inject({ method: "GET", url });

			return { status: response.statusCode, body: response.json() };
		},
	};
}
