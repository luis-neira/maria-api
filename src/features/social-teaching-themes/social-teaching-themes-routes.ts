import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { BadRequest, NotFound } from "#shared/problem-schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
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
				description: "Returns the full list of Social Teaching themes.",
				tags: ["social-teaching-themes"],
				summary: "Get all Social Teaching themes",
				response: {
					200: {
						description: "List of all Social Teaching themes",
						content: {
							"application/json": {
								schema: makeSuccessSchema(
									Type.Array(SocialTeachingTheme),
								).build(),
							},
						},
					},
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
				description: "Returns the Social Teaching theme with the given id.",
				tags: ["social-teaching-themes"],
				summary: "Get a Social Teaching theme",
				params: Type.Pick(SocialTeachingTheme, ["id"]),
				response: {
					200: {
						description: "The requested Social Teaching theme",
						content: {
							"application/json": {
								schema: makeSuccessSchema(SocialTeachingTheme).build(),
							},
						},
					},
					400: {
						description: "Invalid Social Teaching theme ID",
						content: { "application/problem+json": { schema: BadRequest } },
					},
					404: {
						description: "Social Teaching theme not found",
						content: { "application/problem+json": { schema: NotFound } },
					},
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
