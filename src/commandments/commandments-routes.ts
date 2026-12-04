import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { Commandment } from "./commandments-schemas.ts";
import type { CommandmentsService } from "./commandments-service.ts";
import commandmentQuestionsRoutes from "./questions/commandment-questions-routes.ts";
import type { CommandmentQuestionsService } from "./questions/commandment-questions-service.ts";

export interface CommandmentsOptions {
	commandments: CommandmentsService;
	commandmentQuestions: CommandmentQuestionsService;
}

const commandmentsRoutes: FastifyPluginAsyncTypebox<
	CommandmentsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Object({
						data: Type.Array(Commandment),
						meta: Type.Optional(
							Type.Object({}, { additionalProperties: true }),
						),
					}),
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
					200: Type.Object({
						data: Commandment,
						meta: Type.Optional(
							Type.Object({}, { additionalProperties: true }),
						),
					}),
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
