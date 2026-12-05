import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
import dutiesRoutes from "./duties/sol-duties-routes.ts";

const solExaminationRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Object({ key: Type.String() }),
				response: {
					200: createSuccessSchema(
						Type.Object({
							id: Type.Number(),
							stateOfLifeKey: Type.String(),
							title: Type.String(),
						}),
					),
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.solExamination.getByStateOfLifeKey(request.params.key),
			),
	);

	app.register(dutiesRoutes, {
		...opts,
		prefix: "/duties",
	});
};

export default solExaminationRoutes;
