import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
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
		async () =>
			opts.responses.success(await opts.socialTeachingThemesService.list()),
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
		async (request) =>
			opts.responses.success(
				await opts.socialTeachingThemesService.getById(request.params.id),
			),
	);

	app.register(socialTeachingThemeQuestionsRoutes, {
		...opts,
		prefix: "/:socialTeachingThemeId/questions",
	});
};

export default socialTeachingThemesRoutes;
