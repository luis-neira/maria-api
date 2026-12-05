import { fileURLToPath } from "node:url";

import autoload from "@fastify/autoload";
import type { FastifyPluginAsync } from "fastify";

import type { ApiOptions } from "../api-options.ts";

const apiRoutes: FastifyPluginAsync<ApiOptions> = async (api, opts) => {
	const {
		responses,
		stateOfLifeCategories,
		categoryStatesOfLife,
		statesOfLife,
		solExamination,
		solDuties,
		dutyQuestions,
		oopPrepQuestions,
		gospelSayings,
		gospelSayingQuestions,
		socialTeachingThemes,
		socialTeachingThemeQuestions,
		commandments,
		commandmentQuestions,
		churchPrecepts,
		churchPreceptQuestions,
	} = opts;

	const autoloadOptions = {
		maxDepth: 1,
		matchFilter: /^\/[^/]+\/[^/]+-routes\.ts$/,
		options: {
			responses,
			stateOfLifeCategories,
			categoryStatesOfLife,
			statesOfLife,
			solExamination,
			solDuties,
			dutyQuestions,
			oopPrepQuestions,
			gospelSayings,
			gospelSayingQuestions,
			socialTeachingThemes,
			socialTeachingThemeQuestions,
			commandments,
			commandmentQuestions,
			churchPrecepts,
			churchPreceptQuestions,
		},
	};

	api.register(autoload, {
		...autoloadOptions,
		dir: fileURLToPath(new URL("../features", import.meta.url)),
	});
};

export default apiRoutes;
