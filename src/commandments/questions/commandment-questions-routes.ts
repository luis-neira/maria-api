import type { FastifyPluginAsync } from "fastify";
import { S } from "fluent-json-schema";
import { commandmentNumberParams } from "../commandments-schemas.ts";
import type { CommandmentQuestionsService } from "./commandment-questions-service.ts";

interface CommandmentQuestionsOptions {
	commandmentQuestions: CommandmentQuestionsService;
}

const questionSchema = S.object()
	.prop("id", S.integer())
	.prop("commandmentId", S.integer())
	.prop("questionPosition", S.integer())
	.prop("text", S.string());

const commandmentQuestionsRoutes: FastifyPluginAsync<
	CommandmentQuestionsOptions
> = async (app, opts) => {
	app.get<{ Params: { number: number } }>(
		"/",
		{
			schema: {
				params: commandmentNumberParams,
				response: { 200: S.array().items(questionSchema).valueOf() },
			},
		},
		async (request) =>
			opts.commandmentQuestions.listByCommandmentNumber(request.params.number),
	);
};

export default commandmentQuestionsRoutes;
