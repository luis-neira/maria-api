import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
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
				params: Type.Pick(Commandment, ["number"]),
				response: {
					200: createSuccessSchema(Type.Array(CommandmentQuestion)),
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
