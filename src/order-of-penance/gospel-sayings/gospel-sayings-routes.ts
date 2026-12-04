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
		{
			schema: {
				response: {
					200: Type.Object({
						data: Type.Array(GospelSaying),
						meta: Type.Optional(Type.Object({})),
					}),
				},
			},
		},
		async () => ({ data: await opts.gospelSayings.list() }),
	);
	app.get(
		"/:id",
		{
			schema: {
				params: Type.Pick(GospelSaying, ["id"]),
				response: {
					200: Type.Object({
						data: GospelSaying,
						meta: Type.Optional(Type.Object({})),
					}),
				},
			},
		},
		async (request) => ({
			data: await opts.gospelSayings.getById(request.params.id),
		}),
	);
	app.register(gospelSayingQuestionsRoutes, {
		prefix: "/:orderOfPenanceGospelSayingId/questions",
		gospelSayingQuestions: opts.gospelSayingQuestions,
	});
};
export default routes;
