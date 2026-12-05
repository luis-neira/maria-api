import { createRequire } from "node:module";

import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import Fastify, {
	type FastifyInstance,
	type FastifyPluginCallback,
	type FastifyServerOptions,
} from "fastify";
import type { FastifyOverviewOptions } from "fastify-overview";
import { Type } from "typebox";

import { errorHandler, notFoundHandler } from "./app-handlers.ts";
import { createChurchPreceptsDao } from "./church-precepts/church-precepts-dao.ts";
import { createChurchPreceptsService } from "./church-precepts/church-precepts-service.ts";
import { createChurchPreceptQuestionsDao } from "./church-precepts/questions/church-precept-questions-dao.ts";
import { createChurchPreceptQuestionsService } from "./church-precepts/questions/church-precept-questions-service.ts";
import { createCommandmentsDao } from "./commandments/commandments-dao.ts";
import { createCommandmentsService } from "./commandments/commandments-service.ts";
import { createCommandmentQuestionsDao } from "./commandments/questions/commandment-questions-dao.ts";
import { createCommandmentQuestionsService } from "./commandments/questions/commandment-questions-service.ts";
import { createGospelSayingsDao } from "./order-of-penance/gospel-sayings/gospel-sayings-dao.ts";
import { createGospelSayingsService } from "./order-of-penance/gospel-sayings/gospel-sayings-service.ts";
import { createGospelSayingQuestionsDao } from "./order-of-penance/gospel-sayings/questions/gospel-saying-questions-dao.ts";
import { createGospelSayingQuestionsService } from "./order-of-penance/gospel-sayings/questions/gospel-saying-questions-service.ts";
import { createOopPrepQuestionsDao } from "./order-of-penance/prep-questions/oop-prep-questions-dao.ts";
import { createOopPrepQuestionsService } from "./order-of-penance/prep-questions/oop-prep-questions-service.ts";
import apiRoutes from "./plugins/api.ts";
import dbPlugin from "./plugins/db.ts";
import {
	createSuccessSchema,
	successResponse,
} from "./shared/success-response.ts";
import { createSocialTeachingThemeQuestionsDao } from "./social-teaching-themes/questions/social-teaching-theme-questions-dao.ts";
import { createSocialTeachingThemeQuestionsService } from "./social-teaching-themes/questions/social-teaching-theme-questions-service.ts";
import { createSocialTeachingThemesDao } from "./social-teaching-themes/social-teaching-themes-dao.ts";
import { createSocialTeachingThemesService } from "./social-teaching-themes/social-teaching-themes-service.ts";
import { createStateOfLifeCategoriesDao } from "./state-of-life-categories/state-of-life-categories-dao.ts";
import { createStateOfLifeCategoriesService } from "./state-of-life-categories/state-of-life-categories-service.ts";
import { createCategoryStatesOfLifeDao } from "./state-of-life-categories/states-of-life/category-states-of-life-dao.ts";
import { createCategoryStatesOfLifeService } from "./state-of-life-categories/states-of-life/category-states-of-life-service.ts";
import { createDutyQuestionsDao } from "./states-of-life/examination/duties/questions/duty-questions-dao.ts";
import { createDutyQuestionsService } from "./states-of-life/examination/duties/questions/duty-questions-service.ts";
import { createSolDutiesDao } from "./states-of-life/examination/duties/sol-duties-dao.ts";
import { createSolDutiesService } from "./states-of-life/examination/duties/sol-duties-service.ts";
import { createSolExaminationDao } from "./states-of-life/examination/sol-examination-dao.ts";
import { createSolExaminationService } from "./states-of-life/examination/sol-examination-service.ts";
import { createStatesOfLifeDao } from "./states-of-life/states-of-life-dao.ts";
import { createStatesOfLifeService } from "./states-of-life/states-of-life-service.ts";

// Everything the app needs from the outside. Only server.ts reads process.env.
export interface AppOptions extends FastifyServerOptions {
	databaseUrl: string;
	corsAllowedOrigins?: string;
	enableOverview: boolean;
}

type FatifyOverview = FastifyPluginCallback<FastifyOverviewOptions>;

const req = createRequire(import.meta.url);

export function buildApp({
	databaseUrl,
	corsAllowedOrigins,
	...fastifyOpts
}: AppOptions) {
	const origins = parseCorsOrigins(corsAllowedOrigins);
	const app = Fastify(fastifyOpts);

	if (fastifyOpts.enableOverview) {
		const overview: FatifyOverview = req("fastify-overview");
		app.register(overview, {
			exposeRoute: true,
		});

		app.addHook("onRoute", (routeOptions) => {
			if (
				routeOptions.url === "/fastify-overview-ui" ||
				routeOptions.url.startsWith("/fastify-overview-ui/")
			) {
				routeOptions.helmet = {
					contentSecurityPolicy: false,
				};
			}
		});
	}

	// Set at the root, so every plugin inherits them
	app.setErrorHandler(errorHandler);
	app.setNotFoundHandler(notFoundHandler(app));

	app.register(helmet, {
		contentSecurityPolicy: {
			useDefaults: false,
			directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] },
		},
		strictTransportSecurity: false,
	});

	if (fastifyOpts.enableOverview) {
		app.register(req("fastify-overview-ui"));
	}

	app.register(cors, {
		delegator: (request, callback) => {
			const ordinaryOptions =
				request.method === "OPTIONS" &&
				(!request.headers.origin ||
					!request.headers["access-control-request-method"]);
			callback(null, {
				origin: ordinaryOptions ? false : origins,
				methods: ["GET", "HEAD"],
				allowedHeaders: [],
				exposedHeaders: ["Allow", "WWW-Authenticate"],
				maxAge: 600,
			});
		},
	});

	app.register(dbPlugin, { connectionString: databaseUrl });

	const apiOptions = ({ db }: FastifyInstance) => {
		return {
			responses: { success: successResponse },
			stateOfLifeCategories: createStateOfLifeCategoriesService(
				createStateOfLifeCategoriesDao(db),
			),
			categoryStatesOfLife: createCategoryStatesOfLifeService(
				createCategoryStatesOfLifeDao(db),
			),
			statesOfLife: createStatesOfLifeService(createStatesOfLifeDao(db)),
			solExamination: createSolExaminationService(createSolExaminationDao(db)),
			solDuties: createSolDutiesService(createSolDutiesDao(db)),
			dutyQuestions: createDutyQuestionsService(createDutyQuestionsDao(db)),
			gospelSayings: createGospelSayingsService(createGospelSayingsDao(db)),
			gospelSayingQuestions: createGospelSayingQuestionsService(
				createGospelSayingQuestionsDao(db),
			),
			oopPrepQuestions: createOopPrepQuestionsService(
				createOopPrepQuestionsDao(db),
			),
			socialTeachingThemes: createSocialTeachingThemesService(
				createSocialTeachingThemesDao(db),
			),
			socialTeachingThemeQuestions: createSocialTeachingThemeQuestionsService(
				createSocialTeachingThemeQuestionsDao(db),
			),
			commandments: createCommandmentsService(createCommandmentsDao(db)),
			commandmentQuestions: createCommandmentQuestionsService(
				createCommandmentQuestionsDao(db),
			),
			churchPrecepts: createChurchPreceptsService(createChurchPreceptsDao(db)),
			churchPreceptQuestions: createChurchPreceptQuestionsService(
				createChurchPreceptQuestionsDao(db),
			),
		};
	};

	// The prefix goes on a wrapper: Fastify documents `prefix` only for
	// object options, and `apiOptions` is a function.
	app.register(
		async (api) => {
			api.register(apiRoutes, apiOptions);
		},
		{ prefix: "/api" },
	);

	// Outside /api: for the load balancer, not part of the API
	app.get(
		"/health",
		{
			schema: {
				response: {
					200: createSuccessSchema(Type.Object({ status: Type.Literal("ok") })),
				},
			},
		},
		async () => ({ data: { status: "ok" } }),
	);

	return app;
}

function parseCorsOrigins(value?: string): string[] {
	if (!value?.trim()) {
		return [];
	}

	return value.split(",").map((entry) => {
		const origin = entry.trim();
		let url: URL;

		try {
			url = new URL(origin);
		} catch {
			throw new Error(`Invalid CORS_ALLOWED_ORIGINS entry: ${origin}`);
		}

		if (!["http:", "https:"].includes(url.protocol) || url.origin !== origin) {
			throw new Error(`Invalid CORS_ALLOWED_ORIGINS entry: ${origin}`);
		}

		return origin;
	});
}
