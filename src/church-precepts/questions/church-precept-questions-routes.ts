import type { FastifyPluginAsync } from "fastify";
import { S } from "fluent-json-schema";
import { churchPreceptNumberParams } from "../church-precepts-schemas.ts";
import type { ChurchPreceptQuestionsService } from "./church-precept-questions-service.ts";

export interface ChurchPreceptQuestionsOptions {
	churchPreceptQuestions: ChurchPreceptQuestionsService;
}

const questionSchema = S.object()
	.prop("id", S.integer())
	.prop("churchPreceptId", S.integer())
	.prop("questionPosition", S.integer())
	.prop("text", S.string());

const churchPreceptQuestionsRoutes: FastifyPluginAsync<
	ChurchPreceptQuestionsOptions
> = async (app, opts) => {
	app.get<{ Params: { number: number } }>(
		"/",
		{
			schema: {
				params: churchPreceptNumberParams,
				response: { 200: S.array().items(questionSchema).valueOf() },
			},
		},
		async (request) =>
			opts.churchPreceptQuestions.listByChurchPreceptNumber(
				request.params.number,
			),
	);
};

export default churchPreceptQuestionsRoutes;
