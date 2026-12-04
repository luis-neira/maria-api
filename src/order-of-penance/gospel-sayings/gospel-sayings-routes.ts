import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#src/success-response.ts";
import { GospelSaying } from "./gospel-sayings-schemas.ts";
import type { GospelSayingsService } from "./gospel-sayings-service.ts";
import gospelSayingQuestionsRoutes, {
	type GospelSayingQuestionsOptions,
} from "./questions/gospel-saying-questions-routes.ts";

export interface GospelSayingsOptions extends GospelSayingQuestionsOptions {
	gospelSayings: GospelSayingsService;
}

const gospelSayingsRoutes: FastifyPluginAsyncTypebox<
	GospelSayingsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: createSuccessSchema(Type.Array(GospelSaying)),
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
					200: createSuccessSchema(GospelSaying),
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
export default gospelSayingsRoutes;
