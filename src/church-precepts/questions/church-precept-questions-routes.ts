import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { ChurchPreceptQuestion } from "./church-precept-questions-schemas.ts";
import type { ChurchPreceptQuestionsService } from "./church-precept-questions-service.ts";

export interface ChurchPreceptQuestionsOptions {
	churchPreceptQuestions: ChurchPreceptQuestionsService;
}

const churchPreceptQuestionsRoutes: FastifyPluginAsyncTypebox<
	ChurchPreceptQuestionsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Pick(ChurchPreceptQuestion, ["churchPreceptNumber"]),
				response: { 200: Type.Array(ChurchPreceptQuestion) },
			},
		},
		async (request) =>
			opts.churchPreceptQuestions.listByChurchPreceptNumber(
				request.params.churchPreceptNumber,
			),
	);
};

export default churchPreceptQuestionsRoutes;
