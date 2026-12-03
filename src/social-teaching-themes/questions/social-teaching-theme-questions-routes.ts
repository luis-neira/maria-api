import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import type { SocialTeachingThemeQuestionsService } from "./social-teaching-theme-questions-service.ts";

export interface SocialTeachingThemeQuestionsOptions {
	socialTeachingThemeQuestions: SocialTeachingThemeQuestionsService;
}

const questionSchema = Type.Object({
	id: Type.Optional(Type.Integer()),
	themeId: Type.Integer(),
	questionPosition: Type.Integer(),
	text: Type.String(),
});

const idParams = Type.Object({ id: Type.Integer({ minimum: 1 }) });

const routes: FastifyPluginAsyncTypebox<
	SocialTeachingThemeQuestionsOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				params: idParams,
				response: {
					200: Type.Array(questionSchema),
				},
			},
		},
		async (request) =>
			opts.socialTeachingThemeQuestions.listbyThemeId(request.params.id),
	);
};

export default routes;
