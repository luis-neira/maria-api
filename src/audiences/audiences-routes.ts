import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
import { Audience } from "./audiences-schemas.ts";
import examinationRoutes from "./examination/examination-routes.ts";

const audiencesRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: createSuccessSchema(Type.Array(Audience)),
				},
			},
		},
		async () => ({ data: await opts.audiences.list() }),
	);

	app.get(
		"/:key",
		{
			schema: {
				params: Type.Pick(Audience, ["key"]),
				response: {
					200: createSuccessSchema(Audience),
				},
			},
		},
		async (request) => ({
			data: await opts.audiences.getByKey(request.params.key),
		}),
	);

	app.register(examinationRoutes, {
		...opts,
		prefix: "/:key/examination",
		// examination: opts.examination,
		// duties: opts.duties,
		// dutyQuestions: opts.dutyQuestions,
	});
};

export default audiencesRoutes;
