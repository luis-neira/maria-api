import type { FastifyPluginAsync } from "fastify";
import { S } from "fluent-json-schema";
import { commandmentNumberParams } from "./commandments-schemas.ts";
import type { CommandmentsService } from "./commandments-service.ts";
import offensesRoutes from "./offenses/offenses-routes.ts";
import type { OffensesService } from "./offenses/offenses-service.ts";
import commandmentQuestionsRoutes from "./questions/commandment-questions-routes.ts";
import type { CommandmentQuestionsService } from "./questions/commandment-questions-service.ts";

export interface CommandmentsOptions {
	commandments: CommandmentsService;
	commandmentQuestions: CommandmentQuestionsService;
	offenses: OffensesService;
}

const commandmentSchema = S.object()
	.prop("id", S.integer())
	.prop("number", S.integer())
	.prop("text", S.string());

const commandmentsRoutes: FastifyPluginAsync<CommandmentsOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: { 200: S.array().items(commandmentSchema).valueOf() },
			},
		},
		async () => opts.commandments.list(),
	);

	app.get<{ Params: { number: number } }>(
		"/:number",
		{
			schema: {
				params: commandmentNumberParams,
				response: { 200: commandmentSchema.valueOf() },
			},
		},
		async (request) => opts.commandments.getByNumber(request.params.number),
	);

	app.register(commandmentQuestionsRoutes, {
		prefix: "/:number/questions",
		commandmentQuestions: opts.commandmentQuestions,
	});

	app.register(offensesRoutes, {
		prefix: "/:number/offenses",
		offenses: opts.offenses,
	});
};

export default commandmentsRoutes;
