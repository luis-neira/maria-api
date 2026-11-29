import type { FastifyPluginAsync } from "fastify";
import { S } from "fluent-json-schema";
import { commandmentNumberParams } from "../commandments-schemas.ts";
import type { OffensesService } from "./offenses-service.ts";

interface OffensesOptions {
	offenses: OffensesService;
}

const offenseSchema = S.object()
	.additionalProperties(false)
	.prop("id", S.integer().required())
	.prop("text", S.string().required());

const offenseCategorySchema = S.object()
	.additionalProperties(false)
	.prop("id", S.integer().required())
	.prop("text", S.string().required())
	.prop("offenses", S.array().items(offenseSchema).required());

const commandmentOffensesSchema = S.object()
	.additionalProperties(false)
	.prop("categories", S.array().items(offenseCategorySchema).required())
	.prop("uncategorized", S.array().items(offenseSchema).required())
	.valueOf();

const offensesRoutes: FastifyPluginAsync<OffensesOptions> = async (
	app,
	opts,
) => {
	app.get<{ Params: { number: number } }>(
		"/",
		{
			schema: {
				params: commandmentNumberParams,
				response: { 200: commandmentOffensesSchema },
			},
		},
		async (request) =>
			opts.offenses.listByCommandmentNumber(request.params.number),
	);
};

export default offensesRoutes;
