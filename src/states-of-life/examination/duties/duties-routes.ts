import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
import { PositiveInt32 } from "../../../schemas.ts";
import questionsRoutes from "./questions/duty-questions-routes.ts";

const Duty = Type.Object({
	id: Type.Integer(),
	stateOfLifeExaminationId: Type.Integer(),
	displayOrder: Type.Integer(),
	title: Type.String(),
});

const dutiesRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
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
				await opts.duties.listByStateOfLifeKey(request.params.key),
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
				await opts.duties.getByStateOfLifeKeyAndId(
					request.params.key,
					request.params.dutyId,
				),
			),
	);
};

export default dutiesRoutes;
