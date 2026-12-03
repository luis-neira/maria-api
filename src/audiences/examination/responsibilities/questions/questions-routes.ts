import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { PositiveInt32 } from "../../../../schemas.ts";
import type { ResponsibilityQuestionsService } from "./questions-service.ts";

export interface ResponsibilityQuestionsOptions {
	responsibilityQuestions: ResponsibilityQuestionsService;
}

const routes: FastifyPluginAsyncTypebox<
	ResponsibilityQuestionsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Object({
					key: Type.String(),
					responsibilityId: PositiveInt32,
				}),
				response: {
					200: Type.Array(
						Type.Object({
							id: Type.Integer(),
							audienceExaminationResponsibilityId: Type.Integer(),
							questionPosition: Type.Integer(),
							text: Type.String(),
							links: Type.Array(
								Type.Object({
									rel: Type.String(),
									href: Type.String(),
									action: Type.Literal("GET"),
								}),
							),
						}),
					),
				},
			},
		},
		async (request) =>
			opts.responsibilityQuestions.listByAudienceKeyAndResponsibilityId(
				request.params.key,
				request.params.responsibilityId,
			),
	);
};

export default routes;
