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
				response: {
					200: createSuccessSchema(Type.Array(OopPrepQuestion)),
				},
			},
		},
		async () =>
			opts.responses.success(await opts.oopPrepQuestionsService.list()),
	);
};

export default oopPrepQuestionsRoutes;
