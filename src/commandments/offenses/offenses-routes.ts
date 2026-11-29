import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";
import { commandmentNumberParams } from "../commandments-schemas.ts";
import type { OffensesService } from "./offenses-service.ts";

interface OffensesOptions {
	offenses: OffensesService;
}

const offenseSchema = Type.Object(
	{ id: Type.Integer(), text: Type.String() },
	{ additionalProperties: false },
);

const offenseCategorySchema = Type.Object(
	{
		id: Type.Integer(),
		text: Type.String(),
		offenses: Type.Array(offenseSchema),
	},
	{ additionalProperties: false },
);

const commandmentOffensesSchema = Type.Object(
	{
		categories: Type.Array(offenseCategorySchema),
		uncategorized: Type.Array(offenseSchema),
	},
	{ additionalProperties: false },
);

const offensesRoutes: FastifyPluginAsyncTypebox<OffensesOptions> = async (
	app,
	opts,
) => {
	app.get(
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
