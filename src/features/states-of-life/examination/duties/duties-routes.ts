import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import type { RegisterOptions } from "fastify";

import type { ApiOptions } from "#src/api-options.ts";
import { getDutyByIdRoute } from "./get-by-id.ts";
import { listDutiesRoute } from "./list.ts";
import { listDutyQuestionsRoute } from "./questions/list.ts";

const dutiesRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	const { prefix: _prefix, ...sliceOptions } = opts as ApiOptions &
		RegisterOptions;

	app.register(listDutyQuestionsRoute, {
		...sliceOptions,
		prefix: "/:dutyId/questions",
	});
	app.register(listDutiesRoute, sliceOptions);
	app.register(getDutyByIdRoute, sliceOptions);
};

export default dutiesRoutes;
