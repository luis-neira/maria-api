import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import socialTeachingThemeQuestionsRoutes from "./questions/social-teaching-theme-questions-routes.ts";
import type { SocialTeachingThemeQuestionsService } from "./questions/social-teaching-theme-questions-service.ts";
import type { SocialTeachingThemesService } from "./social-teaching-themes-service.ts";

export interface SocialTeachingThemesOptions {
	socialTeachingThemes: SocialTeachingThemesService;
	socialTeachingThemeQuestions: SocialTeachingThemeQuestionsService;
}

const socialTeachingThemeSchema = Type.Object({
	id: Type.Optional(Type.Integer()),
	title: Type.Optional(Type.String()),
	order: Type.Optional(Type.Integer()),
});

const socialTeachingThemeIdParams = Type.Object({
	id: Type.Integer({ minimum: 1 }),
});

const routes: FastifyPluginAsyncTypebox<SocialTeachingThemesOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Array(socialTeachingThemeSchema),
				},
			},
		},
		async () => opts.socialTeachingThemes.list(),
	);

	app.get(
		"/:id",
		{
			schema: {
				params: socialTeachingThemeIdParams,
				response: {
					200: socialTeachingThemeSchema,
				},
			},
		},
		async (request) => opts.socialTeachingThemes.getById(request.params.id),
	);

	app.register(socialTeachingThemeQuestionsRoutes, {
		prefix: "/:id/questions",
		socialTeachingThemeQuestions: opts.socialTeachingThemeQuestions,
	});
};

export default routes;
