import { fileURLToPath } from "node:url";

import autoload from "@fastify/autoload";
import type { FastifyPluginAsync } from "fastify";

import type { AudienceCategoriesOptions } from "../audience-categories/audience-categories-routes.ts";
import type { AudiencesOptions } from "../audiences/audiences-routes.ts";
import type { ChurchPreceptsOptions } from "../church-precepts/church-precepts-routes.ts";
import type { CommandmentsOptions } from "../commandments/commandments-routes.ts";
import gospelSayingsRoutes, {
	type GospelSayingsOptions,
} from "../order-of-penance/gospel-sayings/gospel-sayings-routes.ts";
import type { OrderOfPenanceOptions } from "../order-of-penance/order-of-penance-routes.ts";
import type { SocialTeachingThemesOptions } from "../social-teaching-themes/social-teaching-themes-routes.ts";

export interface ApiOptions
	extends AudienceCategoriesOptions,
		AudiencesOptions,
		OrderOfPenanceOptions,
		SocialTeachingThemesOptions,
		CommandmentsOptions,
		ChurchPreceptsOptions,
		GospelSayingsOptions {}

const apiRoutes: FastifyPluginAsync<ApiOptions> = async (api, opts) => {
	const {
		audienceCategories,
		categoryAudiences,
		audiences,
		examination,
		responsibilities,
		responsibilityQuestions,
		preliminaryQuestions,
		socialTeachingThemes,
		socialTeachingThemeQuestions,
		commandments,
		commandmentQuestions,
		churchPrecepts,
		churchPreceptQuestions,
	} = opts;
	api.register(gospelSayingsRoutes, {
		prefix: "/order-of-penance/gospel-sayings",
		gospelSayings: opts.gospelSayings,
		gospelSayingQuestions: opts.gospelSayingQuestions,
	});

	api.register(autoload, {
		dir: fileURLToPath(new URL("..", import.meta.url)),
		maxDepth: 1,
		matchFilter: /^\/[^/]+\/[^/]+-routes\.ts$/,
		options: {
			audienceCategories,
			categoryAudiences,
			audiences,
			examination,
			responsibilities,
			responsibilityQuestions,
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
