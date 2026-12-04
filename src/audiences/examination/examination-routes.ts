import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#src/success-response.ts";
import dutiesRoutes, { type DutiesOptions } from "./duties/duties-routes.ts";
import type { ExaminationService } from "./examination-service.ts";

export interface ExaminationOptions extends DutiesOptions {
	examination: ExaminationService;
}

const examinationRoutes: FastifyPluginAsyncTypebox<ExaminationOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Object({ key: Type.String() }),
				response: {
					200: createSuccessSchema(
						Type.Object({
							id: Type.Number(),
							audienceKey: Type.String(),
							title: Type.String(),
						}),
					),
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

export default examinationRoutes;
