import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { GospelSayingQuestion } from "./gospel-saying-questions-schemas.ts";

const gospelSayingQuestionsRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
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
		async (request) =>
			opts.responses.success(
				await opts.gospelSayingQuestionsService.listByGospelSayingId(
					request.params.orderOfPenanceGospelSayingId,
				),
			),
	);
};

export default gospelSayingQuestionsRoutes;
