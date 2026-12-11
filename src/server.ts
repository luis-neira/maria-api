import closeWithGrace from "close-with-grace";

import { buildApp } from "./app.ts";
import { loadConfig } from "./config.ts";

const config = loadConfig(process.env);
const app = buildApp({
	databaseUrl: config.databaseUrl,
	databaseOptions: config.databaseOptions,
	corsAllowedOrigins: config.corsAllowedOrigins,
	logger: true,
	overview: config.overview,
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
	await app.listen({ port: config.port, host: config.host });

	if (config.overview.swagger || config.overview.fastify) {
		const host = ["0.0.0.0", "::"].includes(config.host)
			? "localhost"
			: config.host.includes(":")
				? `[${config.host}]`
				: config.host;

		if (config.overview.swagger) {
			app.log.info(
				`Swagger UI: http://${host}:${config.port}/api/documentation/`,
			);
		}

		if (config.overview.fastify) {
			app.log.info(
				`Fastify overview: http://${host}:${config.port}/fastify-overview-ui/`,
			);
		}
	}

	app.ready(() => {
		const printerMap = {
			routes: () => console.log(app.printRoutes()),
			plugins: () => console.error(app.printPlugins()),
		};

		const printer = config.tree
			? printerMap[config.tree as keyof typeof printerMap]
			: undefined;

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
