import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import examinationRoutes from "./examination/sol-examination-routes.ts";
import { StateOfLife } from "./states-of-life-schemas.ts";

const statesOfLifeRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: createSuccessSchema(Type.Array(StateOfLife)),
				},
			},
		},
		async () => opts.responses.success(await opts.statesOfLifeService.list()),
	);

	app.get(
		"/:key",
		{
			schema: {
				params: Type.Pick(StateOfLife, ["key"]),
				response: {
					200: createSuccessSchema(StateOfLife),
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.statesOfLifeService.getByKey(request.params.key),
			),
	);

	app.register(examinationRoutes, {
		...opts,
		prefix: "/:key/examination",
	});
};

export default statesOfLifeRoutes;
