import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { BadRequest, NotFound } from "#shared/problem-schemas.ts";
import { PositiveInt32 } from "#shared/schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";

const dutyQuestionsRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				description:
					"Returns the ordered Examination questions under the given Duty of a State of life examination.",
				tags: ["states-of-life"],
				summary: "Get the Examination questions of a Duty",
				params: Type.Object({
					key: Type.String(),
					dutyId: PositiveInt32,
				}),
				response: {
					200: {
						description: "List of Examination questions for the Duty",
						content: {
							"application/json": {
								schema: makeSuccessSchema(
									Type.Array(
										Type.Object({
											id: Type.Integer(),
											stateOfLifeExaminationDutyId: Type.Integer(),
											displayOrder: Type.Integer(),
											text: Type.String(),
										}),
									),
								).build(),
							},
						},
					},
					400: {
						description: "Invalid State of life duty ID",
						content: { "application/problem+json": { schema: BadRequest } },
					},
					404: {
						description: "State of life duty not found",
						content: { "application/problem+json": { schema: NotFound } },
					},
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
