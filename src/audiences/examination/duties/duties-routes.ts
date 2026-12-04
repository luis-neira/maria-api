import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { PositiveInt32 } from "../../../schemas.ts";
import type { DutiesService } from "./duties-service.ts";
import questionsRoutes, {
	type DutyQuestionsOptions,
} from "./questions/questions-routes.ts";

export interface DutiesOptions extends DutyQuestionsOptions {
	duties: DutiesService;
}

const Duty = Type.Object({
	id: Type.Integer(),
	audienceExaminationId: Type.Integer(),
	displayOrder: Type.Integer(),
	title: Type.String(),
});

const routes: FastifyPluginAsyncTypebox<DutiesOptions> = async (app, opts) => {
	app.register(questionsRoutes, {
		prefix: "/:dutyId/questions",
		dutyQuestions: opts.dutyQuestions,
	});

	app.get(
		"/",
		{
			schema: {
				params: Type.Object({ key: Type.String() }),
				response: {
					200: Type.Object({
						data: Type.Array(Duty),
						meta: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
					}),
				},
			},
		},
		async (request) => ({
			data: await opts.duties.listByAudienceKey(request.params.key),
		}),
	);

	app.get(
		"/:dutyId",
		{
			schema: {
				params: Type.Object({
					key: Type.String(),
					dutyId: PositiveInt32,
				}),
				response: {
					200: Type.Object({
						data: Duty,
						meta: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
					}),
				},
			},
		},
		async (request) => ({
			data: await opts.duties.getByAudienceKeyAndId(
				request.params.key,
				request.params.dutyId,
			),
		}),
	);
};

export default routes;
