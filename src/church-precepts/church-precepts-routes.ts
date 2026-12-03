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
				response: { 200: Type.Array(ChurchPrecept) },
			},
		},
		async () => opts.churchPrecepts.list(),
	);

	app.get(
		"/:number",
		{
			schema: {
				params: Type.Pick(ChurchPrecept, ["number"]),
				response: { 200: ChurchPrecept },
			},
		},
		async (request) => opts.churchPrecepts.getByNumber(request.params.number),
	);

	app.register(churchPreceptQuestionsRoutes, {
		prefix: "/:churchPreceptNumber/questions",
		churchPreceptQuestions: opts.churchPreceptQuestions,
	});
};

export default churchPreceptsRoutes;
