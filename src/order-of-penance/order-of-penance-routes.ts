import type { FastifyPluginAsync } from "fastify";
import { Type } from "typebox";

import prepQuestionsRoutes, {
	type PrepQuestionsOptions,
} from "./prep-questions/prep-questions-routes.ts";

export interface OrderOfPenanceOptions extends PrepQuestionsOptions {}

const OrderOfPenanceLink = Type.Object({
	rel: Type.Union([
		Type.Literal("prep-questions"),
		Type.Literal("gospel-sayings"),
	]),
	href: Type.String(),
	action: Type.Literal("GET"),
});

const routes: FastifyPluginAsync<OrderOfPenanceOptions> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Object({
						data: Type.Object({ links: Type.Array(OrderOfPenanceLink) }),
						meta: Type.Optional(Type.Object({})),
					}),
				},
			},
		},
		async () => ({
			data: {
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
			},
		}),
	);

	app.register(prepQuestionsRoutes, {
		prefix: "/prep-questions",
		prepQuestions: opts.prepQuestions,
	});
};

export default routes;
