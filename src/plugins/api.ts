import type { FastifyPluginAsync } from "fastify";
import churchPreceptsRoutes, {
	type ChurchPreceptsOptions,
} from "../church-precepts/church-precepts-routes.ts";
import commandmentsRoutes, {
	type CommandmentsOptions,
} from "../commandments/commandments-routes.ts";

export interface ApiOptions {
	commandments: CommandmentsOptions;
	churchPrecepts: ChurchPreceptsOptions;
}

const apiRoutes: FastifyPluginAsync<ApiOptions> = async (api, opts) => {
	api.register(commandmentsRoutes, {
		prefix: "/commandments",
		...opts.commandments,
	});

	api.register(churchPreceptsRoutes, {
		prefix: "/church-precepts",
		...opts.churchPrecepts,
	});
};

export default apiRoutes;
