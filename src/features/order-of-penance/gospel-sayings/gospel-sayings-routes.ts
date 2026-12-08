import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { BadRequest, NotFound } from "#shared/problem-schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { GospelSaying } from "./gospel-sayings-schemas.ts";
import gospelSayingQuestionsRoutes from "./questions/gospel-saying-questions-routes.ts";

const gospelSayingsRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				description:
					"Returns the Gospel sayings that head the groups of Examination questions in the Order of Penance form.",
				tags: ["order-of-penance"],
				summary: "Get all Gospel sayings",
				response: {
					200: {
						description: "List of all Gospel sayings",
						content: {
							"application/json": {
								schema: makeSuccessSchema(Type.Array(GospelSaying)).build(),
							},
						},
					},
				},
			},
		},
		async () => opts.responses.success(await opts.gospelSayingsService.list()),
	);

	app.get(
		"/:id",
		{
			schema: {
				description: "Returns the Gospel saying with the given id.",
				tags: ["order-of-penance"],
				summary: "Get a Gospel saying",
				params: Type.Pick(GospelSaying, ["id"]),
				response: {
					200: {
						description: "The requested Gospel saying",
						content: {
							"application/json": {
								schema: makeSuccessSchema(GospelSaying).build(),
							},
						},
					},
					400: {
						description: "Invalid Gospel saying ID",
						content: { "application/problem+json": { schema: BadRequest } },
					},
					404: {
						description: "Gospel saying not found",
						content: { "application/problem+json": { schema: NotFound } },
					},
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.gospelSayingsService.getById(request.params.id),
			),
	);

	app.register(gospelSayingQuestionsRoutes, {
		...opts,
		prefix: "/:orderOfPenanceGospelSayingId/questions",
	});
};

export default gospelSayingsRoutes;
