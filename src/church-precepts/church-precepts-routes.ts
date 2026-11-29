import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import { churchPreceptNumberParams } from "./church-precepts-schemas.ts";
import type { ChurchPreceptsService } from "./church-precepts-service.ts";
import churchPreceptQuestionsRoutes from "./questions/church-precept-questions-routes.ts";
import type { ChurchPreceptQuestionsService } from "./questions/church-precept-questions-service.ts";

export interface ChurchPreceptsOptions {
	churchPrecepts: ChurchPreceptsService;
	churchPreceptQuestions: ChurchPreceptQuestionsService;
}

const churchPreceptSchema = Type.Object({
	id: Type.Optional(Type.Integer()),
	number: Type.Optional(Type.Integer()),
	text: Type.Optional(Type.String()),
});

const churchPreceptsRoutes: FastifyPluginAsyncTypebox<
	ChurchPreceptsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: { 200: Type.Array(churchPreceptSchema) },
			},
		},
		async () => opts.churchPrecepts.list(),
	);

	app.get(
		"/:number",
		{
			schema: {
				params: churchPreceptNumberParams,
				response: { 200: churchPreceptSchema },
			},
		},
		async (request) => opts.churchPrecepts.getByNumber(request.params.number),
	);

	app.register(churchPreceptQuestionsRoutes, {
		prefix: "/:number/questions",
		churchPreceptQuestions: opts.churchPreceptQuestions,
	});
};

export default churchPreceptsRoutes;
