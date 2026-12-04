import type { FastifyPluginAsync } from "fastify";

import { createSuccessSchema } from "#src/success-response.ts";
import gospelSayingsRoutes, {
	type GospelSayingsOptions,
} from "./gospel-sayings/gospel-sayings-routes.ts";
import prepQuestionsRoutes, {
	type PrepQuestionsOptions,
} from "./prep-questions/prep-questions-routes.ts";

export interface OrderOfPenanceOptions
	extends PrepQuestionsOptions,
		GospelSayingsOptions {}

const orderOfPenanceRoutes: FastifyPluginAsync<OrderOfPenanceOptions> = async (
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
