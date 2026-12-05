import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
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
		async () => ({ data: await opts.churchPrecepts.list() }),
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
		async (request) => ({
			data: await opts.churchPrecepts.getById(request.params.id),
		}),
	);

	app.register(churchPreceptQuestionsRoutes, {
		prefix: "/:churchPreceptId/questions",
		churchPreceptQuestions: opts.churchPreceptQuestions,
	});
};

export default churchPreceptsRoutes;
