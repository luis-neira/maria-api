import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { AudienceCategory } from "./audience-categories-schemas.ts";
import type { AudienceCategoriesService } from "./audience-categories-service.ts";
import categoryAudiencesRoutes, {
	type CategoryAudiencesOptions,
} from "./audiences/category-audiences-routes.ts";

export interface AudienceCategoriesOptions extends CategoryAudiencesOptions {
	audienceCategories: AudienceCategoriesService;
}

const routes: FastifyPluginAsyncTypebox<AudienceCategoriesOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Object({
						data: Type.Array(AudienceCategory),
						meta: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
					}),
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
					200: Type.Object({
						data: AudienceCategory,
						meta: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
					}),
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

export default routes;
