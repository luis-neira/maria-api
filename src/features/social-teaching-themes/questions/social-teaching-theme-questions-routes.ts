import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { createSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import { SocialTeachingThemeQuestion } from "./social-teaching-theme-questions-schemas.ts";

const socialTeachingThemeQuestionsRoutes: FastifyPluginAsyncTypebox<
	ApiOptions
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
		async (request) =>
			opts.responses.success(
				await opts.socialTeachingThemeQuestionsService.listbyThemeId(
					request.params.socialTeachingThemeId,
				),
			),
	);
};

export default socialTeachingThemeQuestionsRoutes;
