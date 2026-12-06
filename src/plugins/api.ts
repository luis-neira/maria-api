import { fileURLToPath } from "node:url";

import autoload from "@fastify/autoload";
import type { FastifyPluginAsync } from "fastify";

import type { ApiOptions } from "../api-options.ts";

const apiRoutes: FastifyPluginAsync<ApiOptions> = async (api, opts) => {
	const {
		responses,
		stateOfLifeCategoriesService,
		categoryStatesOfLifeService,
		statesOfLifeService,
		solExaminationService,
		solDutiesService,
		dutyQuestionsService,
		oopPrepQuestionsService,
		gospelSayingsService,
		gospelSayingQuestionsService,
		socialTeachingThemesService,
		socialTeachingThemeQuestionsService,
		commandmentsService,
		commandmentQuestionsService,
		churchPreceptsService,
		churchPreceptQuestionsService,
	} = opts;

	const autoloadOptions = {
		maxDepth: 1,
		matchFilter: /^\/[^/]+\/[^/]+-routes\.ts$/,
		options: {
			responses,
			stateOfLifeCategoriesService,
			categoryStatesOfLifeService,
			statesOfLifeService,
			solExaminationService,
			solDutiesService,
			dutyQuestionsService,
			oopPrepQuestionsService,
			gospelSayingsService,
			gospelSayingQuestionsService,
			socialTeachingThemesService,
			socialTeachingThemeQuestionsService,
			commandmentsService,
			commandmentQuestionsService,
			churchPreceptsService,
			churchPreceptQuestionsService,
		},
	};

	api.register(autoload, {
		...autoloadOptions,
		dir: fileURLToPath(new URL("../features", import.meta.url)),
	});
};

export default apiRoutes;
