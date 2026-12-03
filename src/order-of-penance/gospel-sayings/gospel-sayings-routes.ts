import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { GospelSayingsService } from "./gospel-sayings-service.ts";
import gospelSayingQuestionsRoutes, {
	type GospelSayingQuestionsOptions,
} from "./questions/gospel-saying-questions-routes.ts";

export interface GospelSayingsOptions extends GospelSayingQuestionsOptions {
	gospelSayings: GospelSayingsService;
}
const link = Type.Object({
	rel: Type.Union([Type.Literal("self"), Type.Literal("questions")]),
	href: Type.String(),
	action: Type.Literal("GET"),
});
const saying = Type.Object({
	id: Type.Integer(),
	number: Type.Integer({ minimum: 1 }),
	text: Type.String(),
	citation: Type.String(),
	links: Type.Array(link),
});
const routes: FastifyPluginAsyncTypebox<GospelSayingsOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{ schema: { response: { 200: Type.Array(saying) } } },
		async () => opts.gospelSayings.list(),
	);
	app.get(
		"/:number",
		{
			schema: {
				params: Type.Pick(saying, ["number"]),
				response: { 200: saying },
			},
		},
		async (request) => opts.gospelSayings.getByNumber(request.params.number),
	);
	app.register(gospelSayingQuestionsRoutes, {
		prefix: "/:number/questions",
		gospelSayingQuestions: opts.gospelSayingQuestions,
	});
};
export default routes;
