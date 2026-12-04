import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#src/success-response.ts";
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
				params: Type.Pick(ChurchPreceptQuestion, ["churchPreceptId"]),
				response: {
					200: createSuccessSchema(Type.Array(ChurchPreceptQuestion)),
				},
			},
		},
		async (request) => ({
			data: await opts.churchPreceptQuestions.listByChurchPreceptId(
				request.params.churchPreceptId,
			),
		}),
	);
};

export default churchPreceptQuestionsRoutes;
