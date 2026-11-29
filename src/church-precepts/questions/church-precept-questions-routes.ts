import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import { churchPreceptNumberParams } from "../church-precepts-schemas.ts";
import type { ChurchPreceptQuestionsService } from "./church-precept-questions-service.ts";

export interface ChurchPreceptQuestionsOptions {
	churchPreceptQuestions: ChurchPreceptQuestionsService;
}

const questionSchema = Type.Object({
	id: Type.Optional(Type.Integer()),
	churchPreceptId: Type.Optional(Type.Integer()),
	questionPosition: Type.Optional(Type.Integer()),
	text: Type.Optional(Type.String()),
});

const churchPreceptQuestionsRoutes: FastifyPluginAsyncTypebox<
	ChurchPreceptQuestionsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: churchPreceptNumberParams,
				response: { 200: Type.Array(questionSchema) },
			},
		},
		async (request) =>
			opts.churchPreceptQuestions.listByChurchPreceptNumber(
				request.params.number,
			),
	);
};

export default churchPreceptQuestionsRoutes;
