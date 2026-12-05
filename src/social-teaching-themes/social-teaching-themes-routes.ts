import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import type { ApiOptions } from "#src/api-options.ts";
import { createSuccessSchema } from "#src/success-response.ts";
import socialTeachingThemeQuestionsRoutes from "./questions/social-teaching-theme-questions-routes.ts";
import { SocialTeachingTheme } from "./social-teaching-themes-schemas.ts";

const socialTeachingThemesRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: createSuccessSchema(Type.Array(SocialTeachingTheme)),
				},
			},
		},
		async () => ({ data: await opts.socialTeachingThemes.list() }),
	);

	app.get(
		"/:id",
		{
			schema: {
				params: Type.Pick(SocialTeachingTheme, ["id"]),
				response: {
					200: createSuccessSchema(SocialTeachingTheme),
				},
			},
		},
		async (request) => ({
			data: await opts.socialTeachingThemes.getById(request.params.id),
		}),
	);

	app.register(socialTeachingThemeQuestionsRoutes, {
		prefix: "/:socialTeachingThemeId/questions",
		socialTeachingThemeQuestions: opts.socialTeachingThemeQuestions,
	});
};

export default socialTeachingThemesRoutes;
