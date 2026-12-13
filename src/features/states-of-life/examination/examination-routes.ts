import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import type { RegisterOptions } from "fastify";

import type { ApiOptions } from "#src/api-options.ts";
import dutiesRoutes from "./duties/duties-routes.ts";
import { getStateOfLifeExaminationRoute } from "./get-by-state-of-life-key.ts";

const examinationRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	const { prefix: _prefix, ...sliceOptions } = opts as ApiOptions &
		RegisterOptions;

	app.register(getStateOfLifeExaminationRoute, sliceOptions);
	app.register(dutiesRoutes, {
		...sliceOptions,
		prefix: "/duties",
	});
};

export default examinationRoutes;
