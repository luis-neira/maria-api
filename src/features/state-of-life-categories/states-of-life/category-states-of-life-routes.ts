import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { NotFound } from "#shared/problem-schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { StateOfLife } from "../../states-of-life/states-of-life-schemas.ts";

const categoryStatesOfLifeRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				description:
					"Returns the States of life that belong to the given State of life category.",
				tags: ["state-of-life-categories"],
				summary: "Get the States of life in a State of life category",
				params: Type.Object({ key: Type.String() }),
				response: {
					200: {
						description: "List of States of life in the State of life category",
						content: {
							"application/json": {
								schema: makeSuccessSchema(Type.Array(StateOfLife)).build(),
							},
						},
					},
					404: {
						description: "State of life category not found",
						content: { "application/problem+json": { schema: NotFound } },
					},
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.categoryStatesOfLifeService.listByCategoryKey(
					request.params.key,
				),
			),
	);
};

export default categoryStatesOfLifeRoutes;
