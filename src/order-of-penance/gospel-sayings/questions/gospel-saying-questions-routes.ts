import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { GospelSayingQuestion } from "./gospel-saying-questions-schemas.ts";
import type { GospelSayingQuestionsService } from "./gospel-saying-questions-service.ts";

export interface GospelSayingQuestionsOptions {
	gospelSayingQuestions: GospelSayingQuestionsService;
}
const routes: FastifyPluginAsyncTypebox<GospelSayingQuestionsOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Pick(GospelSayingQuestion, [
					"orderOfPenanceGospelSayingId",
				]),
				response: {
					200: Type.Object({
						data: Type.Array(GospelSayingQuestion),
						meta: Type.Optional(Type.Object({})),
					}),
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
export default routes;
