import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import { commandmentNumberParams } from "../commandments-schemas.ts";
import type { CommandmentQuestionsService } from "./commandment-questions-service.ts";

interface CommandmentQuestionsOptions {
	commandmentQuestions: CommandmentQuestionsService;
}

const questionSchema = Type.Object({
	id: Type.Optional(Type.Integer()),
	commandmentId: Type.Optional(Type.Integer()),
	questionPosition: Type.Optional(Type.Integer()),
	text: Type.Optional(Type.String()),
});

const commandmentQuestionsRoutes: FastifyPluginAsyncTypebox<
	CommandmentQuestionsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: commandmentNumberParams,
				response: { 200: Type.Array(questionSchema) },
			},
		},
		async (request) =>
			opts.commandmentQuestions.listByCommandmentNumber(request.params.number),
	);
};

export default commandmentQuestionsRoutes;
