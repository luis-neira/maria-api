import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import type { CatholicSocialTeachingThemesService } from "./catholic-social-teaching-themes-service.ts";

export interface CatholicSocialTeachingThemesOptions {
	catholicSocialTeachingThemes: CatholicSocialTeachingThemesService;
}

const routes: FastifyPluginAsyncTypebox<
	CatholicSocialTeachingThemesOptions
> = async (app, opts) => {
	app.get(
		"/",
		{
			schema: {
				response: {
					200: Type.Array(
						Type.Object({
							id: Type.Integer(),
							title: Type.String(),
							order: Type.Integer(),
						}),
					),
				},
			},
		},
		async () => opts.catholicSocialTeachingThemes.list(),
	);
	const params = Type.Object({ id: Type.Integer({ minimum: 1 }) });
	app.get("/:id", { schema: { params } }, async (request) =>
		opts.catholicSocialTeachingThemes.getById(request.params.id),
	);
	app.get("/:id/questions", { schema: { params } }, async (request) =>
		opts.catholicSocialTeachingThemes.listQuestions(request.params.id),
	);
};

export default routes;
