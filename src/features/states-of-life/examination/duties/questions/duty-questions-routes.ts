import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { PositiveInt32 } from "#shared/schemas.ts";
import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";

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
				await opts.dutyQuestionsService.listByStateOfLifeKeyAndDutyId(
					request.params.key,
					request.params.dutyId,
				),
			),
	);
};

export default dutyQuestionsRoutes;
