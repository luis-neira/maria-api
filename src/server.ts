import closeWithGrace from "close-with-grace";

import { buildApp } from "./app.ts";

// The web server: read the environment, build the app, listen on a port
function required(name: string): string {
	const value = process.env[name];

	if (!value) {
		throw new Error(`${name} is not set`);
	}

	return value;
}

const app = buildApp({
	databaseUrl: required("DATABASE_URL"),
	databaseOptions: {
		poolMax: process.env.DATABASE_POOL_MAX,
		connectionTimeoutMs: process.env.DATABASE_CONNECTION_TIMEOUT_MS,
		statementTimeoutMs: process.env.DATABASE_STATEMENT_TIMEOUT_MS,
		queryTimeoutMs: process.env.DATABASE_QUERY_TIMEOUT_MS,
	},
	corsAllowedOrigins: process.env.CORS_ALLOWED_ORIGINS,
	logger: true,
	enableOverview: process.env.FASTIFY_OVERVIEW === "enabled",
});

closeWithGrace(async ({ signal, err }) => {
	if (err) {
		app.log.error({ err }, "server closing with error");
	} else {
		app.log.info(`${signal} received, server closing`);
	}

	await app.close();
	app.log.info("Server closed");
});

try {
	await app.listen({ port: Number(process.env.PORT ?? 3000) });

	app.ready(() => {
		const printerMap = {
			routes: () => console.log(app.printRoutes()),
			plugins: () => console.error(app.printPlugins()),
		};

		const printer =
			printerMap[process.env.FASTIFY_TREE as keyof typeof printerMap];

		printer?.();
	});
} catch (err) {
	app.log.error({ err }, "server startup failed");

	try {
		await app.close();
	} catch (closeErr) {
		app.log.error(
			{ err: closeErr },
			"failed to close server after startup error",
		);
	}

	process.exit(1);
}
