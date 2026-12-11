import { createRequire } from "node:module";

import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import Swagger from "@fastify/swagger";
import SwaggerUI from "@fastify/swagger-ui";
import Fastify, {
	type FastifyInstance,
	type FastifyPluginCallback,
	type FastifyServerOptions,
} from "fastify";
import type { FastifyOverviewOptions } from "fastify-overview";
import { Type } from "typebox";

import { errorHandler, notFoundHandler } from "./app-handlers.ts";
import { createChurchPreceptsDao } from "./features/church-precepts/church-precepts-dao.ts";
import { createChurchPreceptsService } from "./features/church-precepts/church-precepts-service.ts";
import { createChurchPreceptQuestionsDao } from "./features/church-precepts/questions/church-precept-questions-dao.ts";
import { createChurchPreceptQuestionsService } from "./features/church-precepts/questions/church-precept-questions-service.ts";
import { createCommandmentsDao } from "./features/commandments/commandments-dao.ts";
import { createCommandmentsService } from "./features/commandments/commandments-service.ts";
import { createCommandmentQuestionsDao } from "./features/commandments/questions/commandment-questions-dao.ts";
import { createCommandmentQuestionsService } from "./features/commandments/questions/commandment-questions-service.ts";
import { createGospelSayingsDao } from "./features/order-of-penance/gospel-sayings/gospel-sayings-dao.ts";
import { createGospelSayingsService } from "./features/order-of-penance/gospel-sayings/gospel-sayings-service.ts";
import { createGospelSayingQuestionsDao } from "./features/order-of-penance/gospel-sayings/questions/gospel-saying-questions-dao.ts";
import { createGospelSayingQuestionsService } from "./features/order-of-penance/gospel-sayings/questions/gospel-saying-questions-service.ts";
import { createOopPrepQuestionsDao } from "./features/order-of-penance/prep-questions/oop-prep-questions-dao.ts";
import { createOopPrepQuestionsService } from "./features/order-of-penance/prep-questions/oop-prep-questions-service.ts";
import { createSocialTeachingThemeQuestionsDao } from "./features/social-teaching-themes/questions/social-teaching-theme-questions-dao.ts";
import { createSocialTeachingThemeQuestionsService } from "./features/social-teaching-themes/questions/social-teaching-theme-questions-service.ts";
import { createSocialTeachingThemesDao } from "./features/social-teaching-themes/social-teaching-themes-dao.ts";
import { createSocialTeachingThemesService } from "./features/social-teaching-themes/social-teaching-themes-service.ts";
import { createStateOfLifeCategoriesDao } from "./features/state-of-life-categories/state-of-life-categories-dao.ts";
import { createStateOfLifeCategoriesService } from "./features/state-of-life-categories/state-of-life-categories-service.ts";
import { createCategoryStatesOfLifeDao } from "./features/state-of-life-categories/states-of-life/category-states-of-life-dao.ts";
import { createCategoryStatesOfLifeService } from "./features/state-of-life-categories/states-of-life/category-states-of-life-service.ts";
import { createDutyQuestionsDao } from "./features/states-of-life/examination/duties/questions/duty-questions-dao.ts";
import { createDutyQuestionsService } from "./features/states-of-life/examination/duties/questions/duty-questions-service.ts";
import { createSolDutiesDao } from "./features/states-of-life/examination/duties/sol-duties-dao.ts";
import { createSolDutiesService } from "./features/states-of-life/examination/duties/sol-duties-service.ts";
import { createSolExaminationDao } from "./features/states-of-life/examination/sol-examination-dao.ts";
import { createSolExaminationService } from "./features/states-of-life/examination/sol-examination-service.ts";
import { createStatesOfLifeDao } from "./features/states-of-life/states-of-life-dao.ts";
import { createStatesOfLifeService } from "./features/states-of-life/states-of-life-service.ts";
import apiRoutes from "./plugins/api.ts";
import dbPlugin, { type DbOptions } from "./plugins/db.ts";
import { successResponse } from "./shared/success-response.ts";

// Everything the app needs from the outside. Only server.ts reads process.env.
export interface AppOptions extends FastifyServerOptions {
	databaseUrl: string;
	databaseOptions?: Omit<DbOptions, "connectionString">;
	corsAllowedOrigins?: string;
	enableOverview: boolean;
}

type FatifyOverview = FastifyPluginCallback<FastifyOverviewOptions>;

const req = createRequire(import.meta.url);
const pkg: { name: string; description: string; version: string } =
	req("../package.json");

export function buildApp({
	databaseUrl,
	databaseOptions,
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
				routeOptions.url.startsWith("/fastify-overview-ui/") ||
				routeOptions.url === "/documentation" ||
				routeOptions.url.startsWith("/documentation/")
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
		app.register(Swagger, {
			openapi: {
				openapi: "3.0.0",
				info: {
					title: pkg.name,
					description: pkg.description,
					version: pkg.version,
				},
				servers: [
					{
						url: "http://localhost:3000",
						description: "Development server",
					},
				],
				tags: [
					{
						name: "commandments",
						description: "The Ten Commandments in the Catholic numbering.",
					},
					{
						name: "church-precepts",
						description: "The five obligations the Church places on Catholics.",
					},
					{
						name: "social-teaching-themes",
						description: "The seven themes of the Church's social teaching.",
					},
					{
						name: "order-of-penance",
						description:
							"The Order of Penance form: Prep questions and Gospel sayings.",
					},
					{
						name: "state-of-life-categories",
						description:
							"Categories of related States of life, such as the Clerical state.",
					},
					{
						name: "states-of-life",
						description:
							"Groups of people an examination may be written for, such as married people or priests.",
					},
				],
			},
			transform: ({ schema, url }) => ({
				schema:
					url === "/json-overview-ui" ? { ...schema, hide: true } : schema,
				url,
			}),
		});
		app.register(SwaggerUI, { staticCSP: true });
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

	app.register(dbPlugin, { ...databaseOptions, connectionString: databaseUrl });

	const apiOptions = ({ db }: FastifyInstance) => {
		return {
			responses: { success: successResponse },
			stateOfLifeCategoriesService: createStateOfLifeCategoriesService(
				createStateOfLifeCategoriesDao(db),
			),
			categoryStatesOfLifeService: createCategoryStatesOfLifeService(
				createCategoryStatesOfLifeDao(db),
			),
			statesOfLifeService: createStatesOfLifeService(createStatesOfLifeDao(db)),
			solExaminationService: createSolExaminationService(
				createSolExaminationDao(db),
			),
			solDutiesService: createSolDutiesService(createSolDutiesDao(db)),
			dutyQuestionsService: createDutyQuestionsService(
				createDutyQuestionsDao(db),
			),
			gospelSayingsService: createGospelSayingsService(
				createGospelSayingsDao(db),
			),
			gospelSayingQuestionsService: createGospelSayingQuestionsService(
				createGospelSayingQuestionsDao(db),
			),
			oopPrepQuestionsService: createOopPrepQuestionsService(
				createOopPrepQuestionsDao(db),
			),
			socialTeachingThemesService: createSocialTeachingThemesService(
				createSocialTeachingThemesDao(db),
			),
			socialTeachingThemeQuestionsService:
				createSocialTeachingThemeQuestionsService(
					createSocialTeachingThemeQuestionsDao(db),
				),
			commandmentsService: createCommandmentsService(createCommandmentsDao(db)),
			commandmentQuestionsService: createCommandmentQuestionsService(
				createCommandmentQuestionsDao(db),
			),
			churchPreceptsService: createChurchPreceptsService(
				createChurchPreceptsDao(db),
			),
			churchPreceptQuestionsService: createChurchPreceptQuestionsService(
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
	const healthResponse = (status: "pass" | "fail") =>
		Type.Object({
			status: Type.Literal(status),
			checks: Type.Object({
				database: Type.Object({ status: Type.Literal(status) }),
			}),
		});

	app.get(
		"/health",
		{
			schema: {
				hide: true,
				response: {
					200: healthResponse("pass"),
					503: healthResponse("fail"),
				},
			},
		},
		async (_request, reply) => {
			const healthy = await app.checkDatabaseHealth();
			const status = healthy ? "pass" : "fail";

			return reply
				.header("Cache-Control", "no-store")
				.code(healthy ? 200 : 503)
				.send({ status, checks: { database: { status } } });
		},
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

		if (
			!["http:", "https:"].includes(url.protocol) ||
			url.origin !== origin ||
			url.hostname.includes("*")
		) {
			throw new Error(`Invalid CORS_ALLOWED_ORIGINS entry: ${origin}`);
		}

		return origin;
	});
}
