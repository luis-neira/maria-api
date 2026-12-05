import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
import { AudienceCategory } from "./audience-categories-schemas.ts";
import categoryAudiencesRoutes from "./audiences/category-audiences-routes.ts";

const audienceCategoriesRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: createSuccessSchema(Type.Array(AudienceCategory)),
				},
			},
		},
		async () => ({ data: await opts.audienceCategories.list() }),
	);

	app.get(
		"/:key",
		{
			schema: {
				params: Type.Pick(AudienceCategory, ["key"]),
				response: {
					200: createSuccessSchema(AudienceCategory),
				},
			},
		},
		async (request) => ({
			data: await opts.audienceCategories.getByKey(request.params.key),
		}),
	);

	app.register(categoryAudiencesRoutes, {
		...opts,
		prefix: "/:key/audiences",
		// categoryAudiences: opts.categoryAudiences,
	});
};

export default audienceCategoriesRoutes;
