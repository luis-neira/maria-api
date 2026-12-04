import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import socialTeachingThemeQuestionsRoutes from "./questions/social-teaching-theme-questions-routes.ts";
import type { SocialTeachingThemeQuestionsService } from "./questions/social-teaching-theme-questions-service.ts";
import { SocialTeachingTheme } from "./social-teaching-themes-schemas.ts";
import type { SocialTeachingThemesService } from "./social-teaching-themes-service.ts";

export interface SocialTeachingThemesOptions {
	socialTeachingThemes: SocialTeachingThemesService;
	socialTeachingThemeQuestions: SocialTeachingThemeQuestionsService;
}

const routes: FastifyPluginAsyncTypebox<SocialTeachingThemesOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Object({
						data: Type.Array(SocialTeachingTheme),
						meta: Type.Optional(Type.Object({})),
					}),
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
					200: Type.Object({
						data: SocialTeachingTheme,
						meta: Type.Optional(Type.Object({})),
					}),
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

export default routes;
