import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import type { RegisterOptions } from "fastify";

import type { ApiOptions } from "#src/api-options.ts";
import { getGospelSayingByIdRoute } from "./get-by-id.ts";
import { listGospelSayingsRoute } from "./list.ts";
import { gospelSayingQuestionsRoutes } from "./questions/list.ts";

const gospelSayingsRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
	app,
	opts,
) => {
	const { prefix: _prefix, ...sliceOptions } = opts as ApiOptions &
		RegisterOptions;

	app.register(listGospelSayingsRoute, sliceOptions);
	app.register(getGospelSayingByIdRoute, sliceOptions);

	app.register(gospelSayingQuestionsRoutes, {
		...sliceOptions,
		prefix: "/:orderOfPenanceGospelSayingId/questions",
	});
};

export default gospelSayingsRoutes;
