import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { BadRequest, NotFound } from "#shared/problem-schemas.ts";
import { PositiveInt32 } from "#shared/schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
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
				params: Type.Object({ number: PositiveInt32 }),
				response: {
					200: {
						description: "List of Examination questions for the Commandment",
						content: {
							"application/json": {
								schema: makeSuccessSchema(
									Type.Array(CommandmentQuestion),
								).build(),
							},
						},
					},
					400: {
						description: "Invalid Commandment number",
						content: { "application/problem+json": { schema: BadRequest } },
					},
					404: {
						description: "Commandment not found",
						content: { "application/problem+json": { schema: NotFound } },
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
