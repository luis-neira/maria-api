import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import type { CatholicSocialTeachingThemesService } from "./catholic-social-teaching-themes-service.ts";
import catholicSocialTeachingThemeQuestionsRoutes from "./questions/catholic-social-teaching-theme-questions-routes.ts";
import type { CatholicSocialTeachingThemeQuestionsService } from "./questions/catholic-social-teaching-theme-questions-service.ts";

export interface CatholicSocialTeachingThemesOptions {
	catholicSocialTeachingThemes: CatholicSocialTeachingThemesService;
	catholicSocialTeachingThemeQuestions: CatholicSocialTeachingThemeQuestionsService;
}

const catholicSocialTeachingThemeSchema = Type.Object({
	id: Type.Optional(Type.Integer()),
	title: Type.Optional(Type.String()),
	order: Type.Optional(Type.Integer()),
});

const catholicSocialTeachingThemeIdParams = Type.Object({
	id: Type.Integer({ minimum: 1 }),
});

const routes: FastifyPluginAsyncTypebox<
	CatholicSocialTeachingThemesOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Array(catholicSocialTeachingThemeSchema),
				},
			},
		},
		async () => opts.catholicSocialTeachingThemes.list(),
	);

	app.get(
		"/:id",
		{
			schema: {
				params: catholicSocialTeachingThemeIdParams,
				response: {
					200: catholicSocialTeachingThemeSchema,
				},
			},
		},
		async (request) =>
			opts.catholicSocialTeachingThemes.getById(request.params.id),
	);

	app.register(catholicSocialTeachingThemeQuestionsRoutes, {
		prefix: "/:id/questions",
		catholicSocialTeachingThemeQuestions:
			opts.catholicSocialTeachingThemeQuestions,
	});
};

export default routes;
