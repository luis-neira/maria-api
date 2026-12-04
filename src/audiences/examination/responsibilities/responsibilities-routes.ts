import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { PositiveInt32 } from "../../../schemas.ts";
import questionsRoutes, {
	type ResponsibilityQuestionsOptions,
} from "./questions/questions-routes.ts";
import type { ResponsibilitiesService } from "./responsibilities-service.ts";

export interface ResponsibilitiesOptions
	extends ResponsibilityQuestionsOptions {
	responsibilities: ResponsibilitiesService;
}

const Responsibility = Type.Object({
	id: Type.Integer(),
	audienceExaminationId: Type.Integer(),
	displayOrder: Type.Integer(),
	title: Type.String(),
	links: Type.Array(
		Type.Object({
			rel: Type.String(),
			href: Type.String(),
			action: Type.Literal("GET"),
		}),
	),
});

const routes: FastifyPluginAsyncTypebox<ResponsibilitiesOptions> = async (
	app,
	opts,
) => {
	app.register(questionsRoutes, {
		prefix: "/:responsibilityId/questions",
		responsibilityQuestions: opts.responsibilityQuestions,
	});

	app.get(
		"/",
		{
			schema: {
				params: Type.Object({ key: Type.String() }),
				response: { 200: Type.Array(Responsibility) },
			},
		},
		async (request) =>
			opts.responsibilities.listByAudienceKey(request.params.key),
	);

	app.get(
		"/:responsibilityId",
		{
			schema: {
				params: Type.Object({
					key: Type.String(),
					responsibilityId: PositiveInt32,
				}),
				response: { 200: Responsibility },
			},
		},
		async (request) =>
			opts.responsibilities.getByAudienceKeyAndId(
				request.params.key,
				request.params.responsibilityId,
			),
	);
};

export default routes;
