import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#src/success-response.ts";
import { PositiveInt32 } from "../../../../schemas.ts";
import type { DutyQuestionsService } from "./questions-service.ts";

export interface DutyQuestionsOptions {
	dutyQuestions: DutyQuestionsService;
}

const dutyQuestionsRoutes: FastifyPluginAsyncTypebox<
	DutyQuestionsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Object({
					key: Type.String(),
					dutyId: PositiveInt32,
				}),
				response: {
					200: createSuccessSchema(
						Type.Array(
							Type.Object({
								id: Type.Integer(),
								audienceExaminationDutyId: Type.Integer(),
								displayOrder: Type.Integer(),
								text: Type.String(),
							}),
						),
					),
				},
			},
		},
		async (request) => ({
			data: await opts.dutyQuestions.listByAudienceKeyAndDutyId(
				request.params.key,
				request.params.dutyId,
			),
		}),
	);
};

export default dutyQuestionsRoutes;
