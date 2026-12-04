import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { Audience } from "../../audiences/audiences-schemas.ts";
import type { CategoryAudiencesService } from "./category-audiences-service.ts";

export interface CategoryAudiencesOptions {
	categoryAudiences: CategoryAudiencesService;
}

const routes: FastifyPluginAsyncTypebox<CategoryAudiencesOptions> = async (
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
						data: Type.Array(Audience),
						meta: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
					}),
				},
			},
		},
		async (request) => ({
			data: await opts.categoryAudiences.listByCategoryKey(request.params.key),
		}),
	);
};

export default routes;
