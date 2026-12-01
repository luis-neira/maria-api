import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import { commandmentNumberParams } from "./commandments-schemas.ts";
import type { CommandmentsService } from "./commandments-service.ts";
import commandmentQuestionsRoutes from "./questions/commandment-questions-routes.ts";
import type { CommandmentQuestionsService } from "./questions/commandment-questions-service.ts";

export interface CommandmentsOptions {
	commandments: CommandmentsService;
	commandmentQuestions: CommandmentQuestionsService;
}

const commandmentSchema = Type.Object({
	id: Type.Optional(Type.Integer()),
	number: Type.Optional(Type.Integer()),
	text: Type.Optional(Type.String()),
});

const commandmentsRoutes: FastifyPluginAsyncTypebox<
	CommandmentsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: { 200: Type.Array(commandmentSchema) },
			},
		},
		async () => opts.commandments.list(),
	);

	app.get(
		"/:number",
		{
			schema: {
				params: commandmentNumberParams,
				response: { 200: commandmentSchema },
			},
		},
		async (request) => opts.commandments.getByNumber(request.params.number),
	);

	app.register(commandmentQuestionsRoutes, {
		prefix: "/:number/questions",
		commandmentQuestions: opts.commandmentQuestions,
	});
};

export default commandmentsRoutes;
