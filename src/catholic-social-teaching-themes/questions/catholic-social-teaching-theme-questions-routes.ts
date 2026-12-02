import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import type { CatholicSocialTeachingThemeQuestionsService } from "./catholic-social-teaching-theme-questions-service.ts";

export interface CatholicSocialTeachingThemeQuestionsOptions {
	catholicSocialTeachingThemeQuestions: CatholicSocialTeachingThemeQuestionsService;
}

const questionSchema = Type.Object({
	id: Type.Optional(Type.Integer()),
	churchPreceptId: Type.Optional(Type.Integer()),
	questionPosition: Type.Integer(),
	text: Type.String(),
});

const idParams = Type.Object({ id: Type.Integer({ minimum: 1 }) });

const routes: FastifyPluginAsyncTypebox<
	CatholicSocialTeachingThemeQuestionsOptions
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
			opts.catholicSocialTeachingThemeQuestions.listbyThemeId(
				request.params.id,
			),
	);
};

export default routes;
