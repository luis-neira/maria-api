import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import gospelSayingsRoutes from "./gospel-sayings/gospel-sayings-routes.ts";
import prepQuestionsRoutes from "./prep-questions/oop-prep-questions-routes.ts";

const orderOfPenanceRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				description:
					"Returns links to the Prep questions and Gospel sayings of the Order of Penance form.",
				tags: ["order-of-penance"],
				summary: "Get the Order of Penance form",
				response: {
					200: {
						description: "Links to the Prep questions and Gospel sayings",
						content: {
							"application/json": {
								schema: makeSuccessSchema(Type.Null(), { links: true }),
							},
						},
					},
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
