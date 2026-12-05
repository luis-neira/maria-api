import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { Commandment } from "../commandments-schemas.ts";
import { CommandmentQuestion } from "./commandment-questions-schemas.ts";

const commandmentQuestionsRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				description:
					"Returns the Examination questions that belong to the given Commandment.",
				tags: ["commandments"],
				summary: "Get the Examination questions of a Commandment",
				params: Type.Pick(Commandment, ["number"]),
				response: {
					200: {
						description: "List of Examination questions for the Commandment",
						...makeSuccessSchema(Type.Array(CommandmentQuestion)).build(),
					},
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.commandmentQuestionsService.listByCommandmentNumber(
					request.params.number,
				),
			),
	);
};

export default commandmentQuestionsRoutes;
