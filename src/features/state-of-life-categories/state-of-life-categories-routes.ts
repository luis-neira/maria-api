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
				description: "Returns the full list of State of life categories.",
				tags: ["state-of-life-categories"],
				summary: "Get all State of life categories",
				response: {
					200: {
						description: "List of all State of life categories",
						...createSuccessSchema(Type.Array(StateOfLifeCategory)),
					},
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
				description: "Returns the State of life category with the given key.",
				tags: ["state-of-life-categories"],
				summary: "Get a State of life category",
				params: Type.Pick(StateOfLifeCategory, ["key"]),
				response: {
					200: {
						description: "The requested State of life category",
						...createSuccessSchema(StateOfLifeCategory),
					},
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
