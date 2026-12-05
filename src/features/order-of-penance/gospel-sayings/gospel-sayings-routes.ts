import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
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
				response: {
					200: createSuccessSchema(Type.Array(GospelSaying)),
				},
			},
		},
		async () => opts.responses.success(await opts.gospelSayingsService.list()),
	);

	app.get(
		"/:id",
		{
			schema: {
				params: Type.Pick(GospelSaying, ["id"]),
				response: {
					200: createSuccessSchema(GospelSaying),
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
