import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
import { StateOfLife } from "../../states-of-life/states-of-life-schemas.ts";

const categoryStatesOfLifeRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Object({ key: Type.String() }),
				response: {
					200: createSuccessSchema(Type.Array(StateOfLife)),
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.categoryStatesOfLife.listByCategoryKey(request.params.key),
			),
	);
};

export default categoryStatesOfLifeRoutes;
