import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#src/success-response.ts";
import { AudienceCategory } from "./audience-categories-schemas.ts";
import type { AudienceCategoriesService } from "./audience-categories-service.ts";
import categoryAudiencesRoutes, {
	type CategoryAudiencesOptions,
} from "./audiences/category-audiences-routes.ts";

export interface AudienceCategoriesOptions extends CategoryAudiencesOptions {
	audienceCategories: AudienceCategoriesService;
}

const audienceCategoriesRoutes: FastifyPluginAsyncTypebox<
	AudienceCategoriesOptions
> = async (app, opts) => {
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
		prefix: "/:key/audiences",
		categoryAudiences: opts.categoryAudiences,
	});
};

export default audienceCategoriesRoutes;
