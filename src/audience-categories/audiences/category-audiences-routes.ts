import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
import { Audience } from "../../audiences/audiences-schemas.ts";
import type { CategoryAudiencesService } from "./category-audiences-service.ts";

export interface CategoryAudiencesOptions {
	categoryAudiences: CategoryAudiencesService;
}

const categoryAudiencesRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Object({ key: Type.String() }),
				response: {
					200: createSuccessSchema(Type.Array(Audience)),
				},
			},
		},
		async (request) => ({
			data: await opts.categoryAudiences.listByCategoryKey(request.params.key),
		}),
	);
};

export default categoryAudiencesRoutes;
