import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { GospelSaying } from "./gospel-sayings-schemas.ts";
import type { GospelSayingsService } from "./gospel-sayings-service.ts";
import gospelSayingQuestionsRoutes, {
	type GospelSayingQuestionsOptions,
} from "./questions/gospel-saying-questions-routes.ts";

export interface GospelSayingsOptions extends GospelSayingQuestionsOptions {
	gospelSayings: GospelSayingsService;
}

const routes: FastifyPluginAsyncTypebox<GospelSayingsOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{ schema: { response: { 200: Type.Array(GospelSaying) } } },
		async () => opts.gospelSayings.list(),
	);
	app.get(
		"/:number",
		{
			schema: {
				params: Type.Pick(GospelSaying, ["number"]),
				response: { 200: GospelSaying },
			},
		},
		async (request) => opts.gospelSayings.getByNumber(request.params.number),
	);
	app.register(gospelSayingQuestionsRoutes, {
		prefix: "/:orderOfPenanceGospelSayingId/questions",
		gospelSayingQuestions: opts.gospelSayingQuestions,
	});
};
export default routes;
