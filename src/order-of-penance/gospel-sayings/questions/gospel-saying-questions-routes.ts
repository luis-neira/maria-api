import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#src/success-response.ts";
import { GospelSayingQuestion } from "./gospel-saying-questions-schemas.ts";
import type { GospelSayingQuestionsService } from "./gospel-saying-questions-service.ts";

export interface GospelSayingQuestionsOptions {
	gospelSayingQuestions: GospelSayingQuestionsService;
}
const gospelSayingQuestionsRoutes: FastifyPluginAsyncTypebox<
	GospelSayingQuestionsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Pick(GospelSayingQuestion, [
					"orderOfPenanceGospelSayingId",
				]),
				response: {
					200: createSuccessSchema(Type.Array(GospelSayingQuestion)),
				},
			},
		},
		async (request) => ({
			data: await opts.gospelSayingQuestions.listByGospelSayingId(
				request.params.orderOfPenanceGospelSayingId,
			),
		}),
	);
};
export default gospelSayingQuestionsRoutes;
