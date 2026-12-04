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
						id: Type.Number(),
						audienceKey: Type.String(),
						title: Type.String(),
						links: Type.Array(
							Type.Object({
								rel: Type.String(),
								href: Type.String(),
								action: Type.Literal("GET"),
							}),
						),
					}),
				},
			},
		},
		async (request) => opts.examination.getByAudienceKey(request.params.key),
	);

	app.register(dutiesRoutes, {
		prefix: "/duties",
		duties: opts.duties,
		dutyQuestions: opts.dutyQuestions,
	});
};

export default routes;
