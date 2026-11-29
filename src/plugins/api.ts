import { fileURLToPath } from "node:url";
import autoload from "@fastify/autoload";
import type { FastifyPluginAsync } from "fastify";
import type { ChurchPreceptsOptions } from "../church-precepts/church-precepts-routes.ts";
import type { CommandmentsOptions } from "../commandments/commandments-routes.ts";

export interface ApiOptions
	extends CommandmentsOptions,
		ChurchPreceptsOptions {}

const apiRoutes: FastifyPluginAsync<ApiOptions> = async (api, opts) => {
	const {
		commandments,
		commandmentQuestions,
		offenses,
		churchPrecepts,
		churchPreceptQuestions,
	} = opts;

	api.register(autoload, {
		dir: fileURLToPath(new URL("..", import.meta.url)),
		maxDepth: 1,
		matchFilter: /^\/[^/]+\/[^/]+-routes\.ts$/,
		options: {
			commandments,
			commandmentQuestions,
			offenses,
			churchPrecepts,
			churchPreceptQuestions,
		},
	});
};

export default apiRoutes;
