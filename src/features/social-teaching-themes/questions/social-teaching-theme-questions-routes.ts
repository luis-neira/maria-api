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
				description:
					"Returns the Examination questions that belong to the given Social Teaching theme.",
				tags: ["social-teaching-themes"],
				summary: "Get the Examination questions of a Social Teaching theme",
				params: Type.Pick(SocialTeachingThemeQuestion, [
					"socialTeachingThemeId",
				]),
				response: {
					200: {
						description:
							"List of Examination questions for the Social Teaching theme",
						...createSuccessSchema(Type.Array(SocialTeachingThemeQuestion)),
					},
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
