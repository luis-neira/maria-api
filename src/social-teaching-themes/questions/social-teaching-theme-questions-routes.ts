import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#src/success-response.ts";
import { SocialTeachingThemeQuestion } from "./social-teaching-theme-questions-schemas.ts";
import type { SocialTeachingThemeQuestionsService } from "./social-teaching-theme-questions-service.ts";

export interface SocialTeachingThemeQuestionsOptions {
	socialTeachingThemeQuestions: SocialTeachingThemeQuestionsService;
}

const socialTeachingThemeQuestionsRoutes: FastifyPluginAsyncTypebox<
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
					200: createSuccessSchema(Type.Array(SocialTeachingThemeQuestion)),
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

export default socialTeachingThemeQuestionsRoutes;
