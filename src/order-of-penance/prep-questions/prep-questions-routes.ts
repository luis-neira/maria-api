import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { successResponse } from "#src/success-response.ts";
import { PrepQuestion } from "./prep-questions-schemas.ts";
import type { PrepQuestionsService } from "./prep-questions-service.ts";

export interface PrepQuestionsOptions {
	prepQuestions: PrepQuestionsService;
}

const routes: FastifyPluginAsyncTypebox<PrepQuestionsOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: successResponse(Type.Array(PrepQuestion)),
				},
			},
		},
		async () => ({ data: await opts.prepQuestions.list() }),
	);
};

export default routes;
