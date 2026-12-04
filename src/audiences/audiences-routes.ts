import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { Audience } from "./audiences-schemas.ts";
import type { AudiencesService } from "./audiences-service.ts";
import examinationRoutes, {
	type ExaminationOptions,
} from "./examination/examination-routes.ts";
export interface AudiencesOptions extends ExaminationOptions {
	audiences: AudiencesService;
}

const routes: FastifyPluginAsyncTypebox<AudiencesOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Object({
						data: Type.Array(Audience),
						meta: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
					}),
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
					200: Type.Object({
						data: Audience,
						meta: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
					}),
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

export default routes;
