import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { SocialTeachingThemeQuestion } from "./social-teaching-theme-questions-schemas.ts";
import type { SocialTeachingThemeQuestionsService } from "./social-teaching-theme-questions-service.ts";

export interface SocialTeachingThemeQuestionsOptions {
	socialTeachingThemeQuestions: SocialTeachingThemeQuestionsService;
}

const routes: FastifyPluginAsyncTypebox<
	SocialTeachingThemeQuestionsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: Type.Pick(SocialTeachingThemeQuestion, [
					"socialTeachingThemeId",
				]),
				response: {
					200: Type.Object({
						data: Type.Array(SocialTeachingThemeQuestion),
						meta: Type.Optional(Type.Object({})),
					}),
				},
			},
		},
		async (request) => ({
			data: await opts.socialTeachingThemeQuestions.listbyThemeId(
				request.params.socialTeachingThemeId,
			),
		}),
	);
};

export default routes;
