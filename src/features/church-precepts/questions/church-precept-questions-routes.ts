import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { ChurchPreceptQuestion } from "./church-precept-questions-schemas.ts";

const churchPreceptQuestionsRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				description:
					"Returns the Examination questions that belong to the given Church precept.",
				tags: ["church-precepts"],
				summary: "Get the Examination questions of a Church precept",
				params: Type.Pick(ChurchPreceptQuestion, ["churchPreceptId"]),
				response: {
					200: {
						description: "List of Examination questions for the Church precept",
						...makeSuccessSchema(Type.Array(ChurchPreceptQuestion)).build(),
					},
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.churchPreceptQuestionsService.listByChurchPreceptId(
					request.params.churchPreceptId,
				),
			),
	);
};

export default churchPreceptQuestionsRoutes;
