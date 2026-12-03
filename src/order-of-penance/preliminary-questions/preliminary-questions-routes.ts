import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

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
					200: Type.Array(
						Type.Object({
							id: Type.Integer({ minimum: 1 }),
							questionPosition: Type.Integer({ minimum: 1 }),
							text: Type.String(),
						}),
					),
				},
			},
		},
		async () => opts.preliminaryQuestions.list(),
	);
};

export default routes;
