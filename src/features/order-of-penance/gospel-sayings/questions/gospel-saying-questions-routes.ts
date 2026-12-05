import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { GospelSayingQuestion } from "./gospel-saying-questions-schemas.ts";

const gospelSayingQuestionsRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				description:
					"Returns the Examination questions grouped under the given Gospel saying.",
				tags: ["order-of-penance"],
				summary: "Get the Examination questions of a Gospel saying",
				params: Type.Pick(GospelSayingQuestion, [
					"orderOfPenanceGospelSayingId",
				]),
				response: {
					200: {
						description: "List of Examination questions for the Gospel saying",
						...makeSuccessSchema(Type.Array(GospelSayingQuestion)).build(),
					},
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
