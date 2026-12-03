import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { Type } from "typebox";

import { Audience } from "./audiences-schemas.ts";
import type { AudiencesService } from "./audiences-service.ts";
import examinationRoutes, {
	type ExaminationOptions,
} from "./examination/examination-routes.ts";
export interface AudiencesOptions extends ExaminationOptions {
	audiences: AudiencesService;
}

const routes: FastifyPluginAsyncTypebox<AudiencesOptions> = async (
	app,
	opts,
) => {
	app.get(
		"/",
		{ schema: { response: { 200: Type.Array(Audience) } } },
		async () => opts.audiences.list(),
	);

	app.get(
		"/:key",
		{
			schema: {
				params: Type.Pick(Audience, ["key"]),
				response: { 200: Audience },
			},
		},
		async (request) => opts.audiences.getByKey(request.params.key),
	);

	app.register(examinationRoutes, {
		prefix: "/:key/examination",
		examination: opts.examination,
		responsibilities: opts.responsibilities,
		responsibilityQuestions: opts.responsibilityQuestions,
	});
};

export default routes;
