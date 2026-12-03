import { fileURLToPath } from "node:url";

import autoload from "@fastify/autoload";
import type { FastifyPluginAsync } from "fastify";

import type { ChurchPreceptsOptions } from "../church-precepts/church-precepts-routes.ts";
import type { CommandmentsOptions } from "../commandments/commandments-routes.ts";
import type { OrderOfPenanceOptions } from "../order-of-penance/order-of-penance-routes.ts";
import type { SocialTeachingThemesOptions } from "../social-teaching-themes/social-teaching-themes-routes.ts";

export interface ApiOptions
	extends OrderOfPenanceOptions,
		SocialTeachingThemesOptions,
		CommandmentsOptions,
		ChurchPreceptsOptions {}

const apiRoutes: FastifyPluginAsync<ApiOptions> = async (api, opts) => {
	const {
		preliminaryQuestions,
		socialTeachingThemes,
		socialTeachingThemeQuestions,
		commandments,
		commandmentQuestions,
		churchPrecepts,
		churchPreceptQuestions,
	} = opts;

	api.register(autoload, {
		dir: fileURLToPath(new URL("..", import.meta.url)),
		maxDepth: 1,
		matchFilter: /^\/[^/]+\/[^/]+-routes\.ts$/,
		options: {
			preliminaryQuestions,
			socialTeachingThemes,
			socialTeachingThemeQuestions,
			commandments,
			commandmentQuestions,
			churchPrecepts,
			churchPreceptQuestions,
		},
	});
};

export default apiRoutes;
