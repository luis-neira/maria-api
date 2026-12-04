import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { ChurchPrecept } from "./church-precepts-schemas.ts";
import type { ChurchPreceptsService } from "./church-precepts-service.ts";
import churchPreceptQuestionsRoutes from "./questions/church-precept-questions-routes.ts";
import type { ChurchPreceptQuestionsService } from "./questions/church-precept-questions-service.ts";

export interface ChurchPreceptsOptions {
	churchPrecepts: ChurchPreceptsService;
	churchPreceptQuestions: ChurchPreceptQuestionsService;
}

const churchPreceptsRoutes: FastifyPluginAsyncTypebox<
	ChurchPreceptsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Object({
						data: Type.Array(ChurchPrecept),
						meta: Type.Optional(Type.Object({})),
					}),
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
					200: Type.Object({
						data: ChurchPrecept,
						meta: Type.Optional(Type.Object({})),
					}),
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
