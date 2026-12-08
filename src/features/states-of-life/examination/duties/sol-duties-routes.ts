import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { BadRequest, NotFound } from "#shared/problem-schemas.ts";
import { PositiveInt32 } from "#shared/schemas.ts";
import { makeSuccessSchema } from "#shared/success-response.ts";
import type { ApiOptions } from "#src/api-options.ts";
import questionsRoutes from "./questions/duty-questions-routes.ts";

const Duty = Type.Object({
	id: Type.Integer(),
	stateOfLifeExaminationId: Type.Integer(),
	displayOrder: Type.Integer(),
	title: Type.String(),
});

const solDutiesRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	app.register(questionsRoutes, {
		...opts,
		prefix: "/:dutyId/questions",
	});

	app.get(
		"/",
		{
			schema: {
				description:
					"Returns the ordered Duties of the examination for the given State of life.",
				tags: ["states-of-life"],
				summary: "Get the Duties of a State of life examination",
				params: Type.Object({ key: Type.String() }),
				response: {
					200: {
						description: "List of Duties in the State of life examination",
						content: {
							"application/json": {
								schema: makeSuccessSchema(Type.Array(Duty)).build(),
							},
						},
					},
					404: {
						description: "State of life not found",
						content: { "application/problem+json": { schema: NotFound } },
					},
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.solDutiesService.listByStateOfLifeKey(request.params.key),
			),
	);

	app.get(
		"/:dutyId",
		{
			schema: {
				description:
					"Returns the Duty with the given id from the examination for the given State of life.",
				tags: ["states-of-life"],
				summary: "Get a Duty",
				params: Type.Object({
					key: Type.String(),
					dutyId: PositiveInt32,
				}),
				response: {
					200: {
						description: "The requested Duty",
						content: {
							"application/json": {
								schema: makeSuccessSchema(Duty).build(),
							},
						},
					},
					400: {
						description: "Invalid State of life duty ID",
						content: { "application/problem+json": { schema: BadRequest } },
					},
					404: {
						description: "State of life duty not found",
						content: { "application/problem+json": { schema: NotFound } },
					},
				},
			},
		},
		async (request) =>
			opts.responses.success(
				await opts.solDutiesService.getByStateOfLifeKeyAndId(
					request.params.key,
					request.params.dutyId,
				),
			),
	);
};

export default solDutiesRoutes;
