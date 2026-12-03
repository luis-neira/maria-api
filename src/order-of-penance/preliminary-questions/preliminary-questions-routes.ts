import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { PreliminaryQuestion } from "./preliminary-questions-schemas.ts";
import type { PreliminaryQuestionsService } from "./preliminary-questions-service.ts";

export interface PreliminaryQuestionsOptions {
	preliminaryQuestions: PreliminaryQuestionsService;
}

const routes: FastifyPluginAsyncTypebox<PreliminaryQuestionsOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Array(PreliminaryQuestion),
				},
			},
		},
		async () => opts.preliminaryQuestions.list(),
	);
};

export default routes;
