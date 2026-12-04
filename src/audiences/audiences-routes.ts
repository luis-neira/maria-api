import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#src/success-response.ts";
import { Audience } from "./audiences-schemas.ts";
import type { AudiencesService } from "./audiences-service.ts";
import examinationRoutes, {
	type ExaminationOptions,
} from "./examination/examination-routes.ts";
export interface AudiencesOptions extends ExaminationOptions {
	audiences: AudiencesService;
}

const audiencesRoutes: FastifyPluginAsyncTypebox<AudiencesOptions> = async (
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
		prefix: "/:key/examination",
		examination: opts.examination,
		duties: opts.duties,
		dutyQuestions: opts.dutyQuestions,
	});
};

export default audiencesRoutes;
