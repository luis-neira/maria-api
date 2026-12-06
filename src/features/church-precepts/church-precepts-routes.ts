import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { ChurchPrecept } from "./church-precepts-schemas.ts";
import churchPreceptQuestionsRoutes from "./questions/church-precept-questions-routes.ts";

const churchPreceptsRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				description: "Returns the full list of Church precepts.",
				tags: ["church-precepts"],
				summary: "Get all Church precepts",
				response: {
					200: {
						description: "List of all Church precepts",
						...makeSuccessSchema(Type.Array(ChurchPrecept)).build(),
					},
				},
			},
		},
		async () => opts.responses.success(await opts.churchPreceptsService.list()),
	);

	app.get(
		"/:id",
		{
			schema: {
				description: "Returns the Church precept with the given id.",
				tags: ["church-precepts"],
				summary: "Get a Church precept",
				params: Type.Pick(ChurchPrecept, ["id"]),
				response: {
					200: {
						description: "The requested Church precept",
						...makeSuccessSchema(ChurchPrecept).build(),
					},
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.churchPreceptsService.getById(request.params.id),
			),
	);

	app.register(churchPreceptQuestionsRoutes, {
		...opts,
		prefix: "/:churchPreceptId/questions",
	});
};

export default churchPreceptsRoutes;
