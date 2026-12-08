import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { BadRequest, NotFound } from "#shared/problem-schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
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
						content: {
							"application/json": {
								schema: makeSuccessSchema(
									Type.Array(SocialTeachingThemeQuestion),
								).build(),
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
				await opts.socialTeachingThemeQuestionsService.listbyThemeId(
					request.params.socialTeachingThemeId,
				),
			),
	);
};

export default socialTeachingThemeQuestionsRoutes;
