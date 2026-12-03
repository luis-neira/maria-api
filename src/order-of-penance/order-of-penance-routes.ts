import type { FastifyPluginAsync } from "fastify";

import preliminaryQuestionsRoutes, {
	type PreliminaryQuestionsOptions,
} from "./preliminary-questions/preliminary-questions-routes.ts";

export interface OrderOfPenanceOptions extends PreliminaryQuestionsOptions {}

const routes: FastifyPluginAsync<OrderOfPenanceOptions> = async (app, opts) => {
	app.get("/", async () => ({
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
	}));

	app.register(preliminaryQuestionsRoutes, {
		prefix: "/preliminary-questions",
		preliminaryQuestions: opts.preliminaryQuestions,
	});
};

export default routes;
