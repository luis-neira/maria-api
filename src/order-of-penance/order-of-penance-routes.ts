import type { FastifyPluginAsync } from "fastify";
import { Type } from "typebox";

import preliminaryQuestionsRoutes, {
	type PreliminaryQuestionsOptions,
} from "./preliminary-questions/preliminary-questions-routes.ts";

export interface OrderOfPenanceOptions extends PreliminaryQuestionsOptions {}

const OrderOfPenanceLink = Type.Object({
	rel: Type.Union([
		Type.Literal("preliminary-questions"),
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
						links: Type.Array(OrderOfPenanceLink),
					}),
				},
			},
		},
		async () => ({
			links: [
				{
					rel: "preliminary-questions",
					href: "/api/order-of-penance/preliminary-questions",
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

	app.register(preliminaryQuestionsRoutes, {
		prefix: "/preliminary-questions",
		preliminaryQuestions: opts.preliminaryQuestions,
	});
};

export default routes;
