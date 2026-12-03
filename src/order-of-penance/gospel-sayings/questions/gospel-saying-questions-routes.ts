import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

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
				params: Type.Object({ number: Type.Integer({ minimum: 1 }) }),
				response: {
					200: Type.Array(
						Type.Object({
							id: Type.Integer(),
							orderOfPenanceGospelSayingId: Type.Integer(),
							questionPosition: Type.Integer(),
							text: Type.String(),
						}),
					),
				},
			},
		},
		async (request) =>
			opts.gospelSayingQuestions.listBySayingNumber(request.params.number),
	);
};
export default routes;
