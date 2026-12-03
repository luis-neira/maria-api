import type { FastifyPluginAsync } from "fastify";

import preliminaryQuestionsRoutes, {
	type PreliminaryQuestionsOptions,
} from "./preliminary-questions/preliminary-questions-routes.ts";

export interface OrderOfPenanceOptions extends PreliminaryQuestionsOptions {}

const routes: FastifyPluginAsync<OrderOfPenanceOptions> = async (app, opts) => {
	app.register(preliminaryQuestionsRoutes, {
		prefix: "/preliminary-questions",
		preliminaryQuestions: opts.preliminaryQuestions,
	});
};

export default routes;
