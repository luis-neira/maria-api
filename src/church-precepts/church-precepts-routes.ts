import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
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
				response: {
					200: createSuccessSchema(Type.Array(ChurchPrecept)),
				},
			},
		},
		async () => opts.responses.success(await opts.churchPrecepts.list()),
	);

	app.get(
		"/:id",
		{
			schema: {
				params: Type.Pick(ChurchPrecept, ["id"]),
				response: {
					200: createSuccessSchema(ChurchPrecept),
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.churchPrecepts.getById(request.params.id),
			),
	);

	app.register(churchPreceptQuestionsRoutes, {
		...opts,
		prefix: "/:churchPreceptId/questions",
	});
};

export default churchPreceptsRoutes;
