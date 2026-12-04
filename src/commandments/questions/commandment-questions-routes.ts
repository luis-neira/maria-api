import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#src/success-response.ts";
import { Commandment } from "../commandments-schemas.ts";
import { CommandmentQuestion } from "./commandment-questions-schemas.ts";
import type { CommandmentQuestionsService } from "./commandment-questions-service.ts";

interface CommandmentQuestionsOptions {
	commandmentQuestions: CommandmentQuestionsService;
}

const commandmentQuestionsRoutes: FastifyPluginAsyncTypebox<
	CommandmentQuestionsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Pick(Commandment, ["number"]),
				response: {
					200: createSuccessSchema(Type.Array(CommandmentQuestion)),
				},
			},
		},
		async (request) => ({
			data: await opts.commandmentQuestions.listByCommandmentNumber(
				request.params.number,
			),
		}),
	);
};

export default commandmentQuestionsRoutes;
