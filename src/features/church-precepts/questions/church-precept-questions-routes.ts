import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { ChurchPreceptQuestion } from "./church-precept-questions-schemas.ts";

const churchPreceptQuestionsRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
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
		async (request) =>
			opts.responses.success(
				await opts.churchPreceptQuestionsService.listByChurchPreceptId(
					request.params.churchPreceptId,
				),
			),
	);
};

export default churchPreceptQuestionsRoutes;
