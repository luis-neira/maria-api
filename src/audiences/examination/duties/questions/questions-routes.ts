import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { PositiveInt32 } from "../../../../schemas.ts";
import type { DutyQuestionsService } from "./questions-service.ts";

export interface DutyQuestionsOptions {
	dutyQuestions: DutyQuestionsService;
}

const routes: FastifyPluginAsyncTypebox<DutyQuestionsOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Object({
					key: Type.String(),
					dutyId: PositiveInt32,
				}),
				response: {
					200: Type.Array(
						Type.Object({
							id: Type.Integer(),
							audienceExaminationDutyId: Type.Integer(),
							displayOrder: Type.Integer(),
							text: Type.String(),
						}),
					),
				},
			},
		},
		async (request) =>
			opts.dutyQuestions.listByAudienceKeyAndDutyId(
				request.params.key,
				request.params.dutyId,
			),
	);
};

export default routes;
