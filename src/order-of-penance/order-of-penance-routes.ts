import type { FastifyPluginAsync } from "fastify";

import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import gospelSayingsRoutes from "./gospel-sayings/gospel-sayings-routes.ts";
import prepQuestionsRoutes from "./prep-questions/oop-prep-questions-routes.ts";

const orderOfPenanceRoutes: FastifyPluginAsync<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: createSuccessSchema(),
				},
			},
		},
		async () =>
			opts.responses.success(null, {
				links: [
					{
						rel: "prep-questions",
						href: "/api/order-of-penance/prep-questions",
						action: "GET",
					},
					{
						rel: "gospel-sayings",
						href: "/api/order-of-penance/gospel-sayings",
						action: "GET",
					},
				],
			}),
	);

	app.register(prepQuestionsRoutes, {
		...opts,
		prefix: "/prep-questions",
	});

	app.register(gospelSayingsRoutes, {
		...opts,
		prefix: "/gospel-sayings",
	});
};

export default orderOfPenanceRoutes;
