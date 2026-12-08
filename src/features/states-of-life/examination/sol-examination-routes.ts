import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { NotFound } from "#shared/problem-schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import dutiesRoutes from "./duties/sol-duties-routes.ts";

const solExaminationRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				description:
					"Returns the State of life examination for the given State of life.",
				tags: ["states-of-life"],
				summary: "Get the examination of a State of life",
				params: Type.Object({ key: Type.String() }),
				response: {
					200: {
						description: "The State of life examination",
						content: {
							"application/json": {
								schema: makeSuccessSchema(
									Type.Object({
										id: Type.Integer(),
										stateOfLifeKey: Type.String(),
										title: Type.String(),
									}),
								).build(),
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
				await opts.solExaminationService.getByStateOfLifeKey(
					request.params.key,
				),
			),
	);

	app.register(dutiesRoutes, {
		...opts,
		prefix: "/duties",
	});
};

export default solExaminationRoutes;
