import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { BadRequest, NotFound } from "#shared/problem-schemas.ts";
import { PositiveInt32 } from "#shared/schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { Commandment } from "./commandments-schemas.ts";
import commandmentQuestionsRoutes from "./questions/commandment-questions-routes.ts";

const commandmentsRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				description: "Returns the full list of Commandments.",
				tags: ["commandments"],
				summary: "Get all Commandments",
				response: {
					200: {
						description: "List of all Commandments",
						content: {
							"application/json": {
								schema: makeSuccessSchema(Type.Array(Commandment)).build(),
							},
						},
					},
				},
			},
		},
		async () => opts.responses.success(await opts.commandmentsService.list()),
	);

	app.get(
		"/:number",
		{
			schema: {
				description: "Returns the Commandment with the given number.",
				tags: ["commandments"],
				summary: "Get a Commandment",
				params: Type.Object({ number: PositiveInt32 }),
				response: {
					200: {
						description: "The requested Commandment",
						content: {
							"application/json": {
								schema: makeSuccessSchema(Commandment).build(),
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
				await opts.commandmentsService.getByNumber(request.params.number),
			),
	);

	app.register(commandmentQuestionsRoutes, {
		...opts,
		prefix: "/:number/questions",
	});
};

export default commandmentsRoutes;
