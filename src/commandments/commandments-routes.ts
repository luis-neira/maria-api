import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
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
				response: {
					200: createSuccessSchema(Type.Array(Commandment)),
				},
			},
		},
		async () => ({ data: await opts.commandments.list() }),
	);

	app.get(
		"/:number",
		{
			schema: {
				params: Type.Pick(Commandment, ["number"]),
				response: {
					200: createSuccessSchema(Commandment),
				},
			},
		},
		async (request) => ({
			data: await opts.commandments.getByNumber(request.params.number),
		}),
	);

	app.register(commandmentQuestionsRoutes, {
		prefix: "/:number/questions",
		commandmentQuestions: opts.commandmentQuestions,
	});
};

export default commandmentsRoutes;
