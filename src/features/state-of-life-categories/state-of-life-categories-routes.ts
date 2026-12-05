import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { StateOfLifeCategory } from "./state-of-life-categories-schemas.ts";
import categoryStatesOfLifeRoutes from "./states-of-life/category-states-of-life-routes.ts";

const stateOfLifeCategoriesRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: createSuccessSchema(Type.Array(StateOfLifeCategory)),
				},
			},
		},
		async () =>
			opts.responses.success(await opts.stateOfLifeCategoriesService.list()),
	);

	app.get(
		"/:key",
		{
			schema: {
				params: Type.Pick(StateOfLifeCategory, ["key"]),
				response: {
					200: createSuccessSchema(StateOfLifeCategory),
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.stateOfLifeCategoriesService.getByKey(request.params.key),
			),
	);

	app.register(categoryStatesOfLifeRoutes, {
		...opts,
		prefix: "/:key/states-of-life",
	});
};

export default stateOfLifeCategoriesRoutes;
