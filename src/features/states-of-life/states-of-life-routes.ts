import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { NotFound } from "#shared/problem-schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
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
				description: "Returns the full list of States of life.",
				tags: ["states-of-life"],
				summary: "Get all States of life",
				response: {
					200: {
						description: "List of all States of life",
						content: {
							"application/json": {
								schema: makeSuccessSchema(Type.Array(StateOfLife)).build(),
							},
						},
					},
				},
			},
		},
		async () => opts.responses.success(await opts.statesOfLifeService.list()),
	);

	app.get(
		"/:key",
		{
			schema: {
				description: "Returns the State of life with the given key.",
				tags: ["states-of-life"],
				summary: "Get a State of life",
				params: Type.Pick(StateOfLife, ["key"]),
				response: {
					200: {
						description: "The requested State of life",
						content: {
							"application/json": {
								schema: makeSuccessSchema(StateOfLife).build(),
							},
						},
					},
					404: {
						description: "State of life not found",
						content: { "application/problem+json": { schema: NotFound } },
					},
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
