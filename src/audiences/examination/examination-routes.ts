import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ExaminationService } from "./examination-service.ts";
import responsibilitiesRoutes, {
	type ResponsibilitiesOptions,
} from "./responsibilities/responsibilities-routes.ts";

export interface ExaminationOptions extends ResponsibilitiesOptions {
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

	app.register(responsibilitiesRoutes, {
		prefix: "/responsibilities",
		responsibilities: opts.responsibilities,
		responsibilityQuestions: opts.responsibilityQuestions,
	});
};

export default routes;
