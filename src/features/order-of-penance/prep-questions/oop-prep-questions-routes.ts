import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { OopPrepQuestion } from "./oop-prep-questions-schemas.ts";

const oopPrepQuestionsRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				description:
					"Returns the Prep questions that open the Order of Penance form.",
				tags: ["order-of-penance"],
				summary: "Get all Prep questions",
				response: {
					200: {
						description: "List of all Prep questions",
						...createSuccessSchema(Type.Array(OopPrepQuestion)),
					},
				},
			},
		},
		async () =>
			opts.responses.success(await opts.oopPrepQuestionsService.list()),
	);
};

export default oopPrepQuestionsRoutes;
