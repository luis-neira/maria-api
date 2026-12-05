import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
import { PositiveInt32 } from "../../../../schemas.ts";

const dutyQuestionsRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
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
					200: createSuccessSchema(
						Type.Array(
							Type.Object({
								id: Type.Integer(),
								stateOfLifeExaminationDutyId: Type.Integer(),
								displayOrder: Type.Integer(),
								text: Type.String(),
							}),
						),
					),
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.dutyQuestions.listByStateOfLifeKeyAndDutyId(
					request.params.key,
					request.params.dutyId,
				),
			),
	);
};

export default dutyQuestionsRoutes;
