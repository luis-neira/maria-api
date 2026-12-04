import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import dutiesRoutes, { type DutiesOptions } from "./duties/duties-routes.ts";
import type { ExaminationService } from "./examination-service.ts";

export interface ExaminationOptions extends DutiesOptions {
	examination: ExaminationService;
}

const routes: FastifyPluginAsyncTypebox<ExaminationOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Object({ key: Type.String() }),
				response: {
					200: Type.Object({
						data: Type.Object({
							id: Type.Number(),
							audienceKey: Type.String(),
							title: Type.String(),
						}),
						meta: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
					}),
				},
			},
		},
		async (request) => ({
			data: await opts.examination.getByAudienceKey(request.params.key),
		}),
	);

	app.register(dutiesRoutes, {
		prefix: "/duties",
		duties: opts.duties,
		dutyQuestions: opts.dutyQuestions,
	});
};

export default routes;
