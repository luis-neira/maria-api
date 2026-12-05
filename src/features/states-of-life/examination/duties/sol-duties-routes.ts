import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { PositiveInt32 } from "#shared/schemas.ts";
import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import questionsRoutes from "./questions/duty-questions-routes.ts";

const Duty = Type.Object({
	id: Type.Integer(),
	stateOfLifeExaminationId: Type.Integer(),
	displayOrder: Type.Integer(),
	title: Type.String(),
});

const solDutiesRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.register(questionsRoutes, {
		...opts,
		prefix: "/:dutyId/questions",
	});

	app.get(
		"/",
		{
			schema: {
				params: Type.Object({ key: Type.String() }),
				response: {
					200: createSuccessSchema(Type.Array(Duty)),
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.solDutiesService.listByStateOfLifeKey(request.params.key),
			),
	);

	app.get(
		"/:dutyId",
		{
			schema: {
				params: Type.Object({
					key: Type.String(),
					dutyId: PositiveInt32,
				}),
				response: {
					200: createSuccessSchema(Duty),
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.solDutiesService.getByStateOfLifeKeyAndId(
					request.params.key,
					request.params.dutyId,
				),
			),
	);
};

export default solDutiesRoutes;
