import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import Fastify, {
	type FastifyInstance,
	type FastifyServerOptions,
} from "fastify";
import { Type } from "typebox";

import { errorHandler, notFoundHandler } from "./app-handlers.ts";
import { createAudienceCategoriesRepository } from "./audience-categories/audience-categories-repository.ts";
import { createAudienceCategoriesService } from "./audience-categories/audience-categories-service.ts";
import { createCategoryAudiencesRepository } from "./audience-categories/audiences/category-audiences-repository.ts";
import { createCategoryAudiencesService } from "./audience-categories/audiences/category-audiences-service.ts";
import { createAudiencesRepository } from "./audiences/audiences-repository.ts";
import { createAudiencesService } from "./audiences/audiences-service.ts";
import { createDutiesRepository } from "./audiences/examination/duties/duties-repository.ts";
import { createDutiesService } from "./audiences/examination/duties/duties-service.ts";
import { createDutyQuestionsRepository } from "./audiences/examination/duties/questions/questions-repository.ts";
import { createDutyQuestionsService } from "./audiences/examination/duties/questions/questions-service.ts";
import { createExaminationRepository } from "./audiences/examination/examination-repository.ts";
import { createExaminationService } from "./audiences/examination/examination-service.ts";
import { createChurchPreceptsRepository } from "./church-precepts/church-precepts-repository.ts";
import { createChurchPreceptsService } from "./church-precepts/church-precepts-service.ts";
import { createChurchPreceptQuestionsRepository } from "./church-precepts/questions/church-precept-questions-repository.ts";
import { createChurchPreceptQuestionsService } from "./church-precepts/questions/church-precept-questions-service.ts";
import { createCommandmentsRepository } from "./commandments/commandments-repository.ts";
import { createCommandmentsService } from "./commandments/commandments-service.ts";
import { createCommandmentQuestionsRepository } from "./commandments/questions/commandment-questions-repository.ts";
import { createCommandmentQuestionsService } from "./commandments/questions/commandment-questions-service.ts";
import { createGospelSayingsRepository } from "./order-of-penance/gospel-sayings/gospel-sayings-repository.ts";
import { createGospelSayingsService } from "./order-of-penance/gospel-sayings/gospel-sayings-service.ts";
import { createGospelSayingQuestionsRepository } from "./order-of-penance/gospel-sayings/questions/gospel-saying-questions-repository.ts";
import { createGospelSayingQuestionsService } from "./order-of-penance/gospel-sayings/questions/gospel-saying-questions-service.ts";
import { createPrepQuestionsRepository } from "./order-of-penance/prep-questions/prep-questions-repository.ts";
import { createPrepQuestionsService } from "./order-of-penance/prep-questions/prep-questions-service.ts";
import apiRoutes from "./plugins/api.ts";
import dbPlugin from "./plugins/db.ts";
import { createSocialTeachingThemeQuestionsRepository } from "./social-teaching-themes/questions/social-teaching-theme-questions-repository.ts";
import { createSocialTeachingThemeQuestionsService } from "./social-teaching-themes/questions/social-teaching-theme-questions-service.ts";
import { createSocialTeachingThemesRepository } from "./social-teaching-themes/social-teaching-themes-repository.ts";
import { createSocialTeachingThemesService } from "./social-teaching-themes/social-teaching-themes-service.ts";
import { createSuccessSchema } from "./success-response.ts";

// Everything the app needs from the outside. Only server.ts reads process.env.
export interface AppOptions extends FastifyServerOptions {
	databaseUrl: string;
	corsAllowedOrigins?: string;
}

export function buildApp({
	databaseUrl,
	corsAllowedOrigins,
	...fastifyOpts
}: AppOptions) {
	const origins = parseCorsOrigins(corsAllowedOrigins);
	const app = Fastify(fastifyOpts);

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
			audienceCategories: createAudienceCategoriesService(
				createAudienceCategoriesRepository(db),
			),
			categoryAudiences: createCategoryAudiencesService(
				createCategoryAudiencesRepository(db),
			),
			audiences: createAudiencesService(createAudiencesRepository(db)),
			examination: createExaminationService(createExaminationRepository(db)),
			duties: createDutiesService(createDutiesRepository(db)),
			dutyQuestions: createDutyQuestionsService(
				createDutyQuestionsRepository(db),
			),
			gospelSayings: createGospelSayingsService(
				createGospelSayingsRepository(db),
			),
			gospelSayingQuestions: createGospelSayingQuestionsService(
				createGospelSayingQuestionsRepository(db),
			),
			prepQuestions: createPrepQuestionsService(
				createPrepQuestionsRepository(db),
			),
			socialTeachingThemes: createSocialTeachingThemesService(
				createSocialTeachingThemesRepository(db),
			),
			socialTeachingThemeQuestions: createSocialTeachingThemeQuestionsService(
				createSocialTeachingThemeQuestionsRepository(db),
			),
			commandments: createCommandmentsService(createCommandmentsRepository(db)),
			commandmentQuestions: createCommandmentQuestionsService(
				createCommandmentQuestionsRepository(db),
			),
			churchPrecepts: createChurchPreceptsService(
				createChurchPreceptsRepository(db),
			),
			churchPreceptQuestions: createChurchPreceptQuestionsService(
				createChurchPreceptQuestionsRepository(db),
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
