import type { FastifyPluginAsync } from "fastify";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
import gospelSayingsRoutes from "./gospel-sayings/gospel-sayings-routes.ts";
import prepQuestionsRoutes from "./prep-questions/prep-questions-routes.ts";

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
		async () => ({
			data: null,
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
		prefix: "/prep-questions",
		prepQuestions: opts.prepQuestions,
	});

	app.register(gospelSayingsRoutes, {
		prefix: "/gospel-sayings",
		gospelSayings: opts.gospelSayings,
		gospelSayingQuestions: opts.gospelSayingQuestions,
	});
};

export default orderOfPenanceRoutes;
