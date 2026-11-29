import type { FastifyPluginAsync } from "fastify";
import { S } from "fluent-json-schema";
import { churchPreceptNumberParams } from "./church-precepts-schemas.ts";
import type { ChurchPreceptsService } from "./church-precepts-service.ts";
import churchPreceptQuestionsRoutes from "./questions/church-precept-questions-routes.ts";
import type { ChurchPreceptQuestionsService } from "./questions/church-precept-questions-service.ts";

export interface ChurchPreceptsOptions {
	churchPrecepts: ChurchPreceptsService;
	churchPreceptQuestions: ChurchPreceptQuestionsService;
}

const churchPreceptSchema = S.object()
	.prop("id", S.integer())
	.prop("number", S.integer())
	.prop("text", S.string());

const churchPreceptsRoutes: FastifyPluginAsync<ChurchPreceptsOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: { 200: S.array().items(churchPreceptSchema).valueOf() },
			},
		},
		async () => opts.churchPrecepts.list(),
	);

	app.get<{ Params: { number: number } }>(
		"/:number",
		{
			schema: {
				params: churchPreceptNumberParams,
				response: { 200: churchPreceptSchema.valueOf() },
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
