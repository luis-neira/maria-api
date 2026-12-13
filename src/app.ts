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
import { parseCorsOrigins } from "./cors-origins.ts";
import { createGetChurchPreceptByIdDao } from "./features/church-precepts/get-by-id/get-church-precept-by-id-dao.ts";
import { createGetChurchPreceptByIdService } from "./features/church-precepts/get-by-id/get-church-precept-by-id-service.ts";
import { createListChurchPreceptsDao } from "./features/church-precepts/list/list-church-precepts-dao.ts";
import { createListChurchPreceptsService } from "./features/church-precepts/list/list-church-precepts-service.ts";
import { createChurchPreceptQuestionsDao } from "./features/church-precepts/questions/list/church-precept-questions-dao.ts";
import { createChurchPreceptQuestionsService } from "./features/church-precepts/questions/list/church-precept-questions-service.ts";
import {
	createGetCommandmentByNumberDao,
	createGetCommandmentByNumberService,
} from "./features/commandments/get-by-number.ts";
import {
	createListCommandmentsDao,
	createListCommandmentsService,
} from "./features/commandments/list.ts";
import {
	createCommandmentQuestionsDao,
	createCommandmentQuestionsService,
} from "./features/commandments/questions/list.ts";
import {
	createGetGospelSayingByIdDao,
	createGetGospelSayingByIdService,
} from "./features/order-of-penance/gospel-sayings/get-by-id.ts";
import {
	createListGospelSayingsDao,
	createListGospelSayingsService,
} from "./features/order-of-penance/gospel-sayings/list.ts";
import {
	createGospelSayingQuestionsDao,
	createGospelSayingQuestionsService,
} from "./features/order-of-penance/gospel-sayings/questions/list.ts";
import {
	createPrepQuestionsDao,
	createPrepQuestionsService,
} from "./features/order-of-penance/prep-questions/list.ts";
import {
	createGetSocialTeachingThemeByIdDao,
	createGetSocialTeachingThemeByIdService,
} from "./features/social-teaching-themes/get-by-id.ts";
import {
	createListSocialTeachingThemesDao,
	createListSocialTeachingThemesService,
} from "./features/social-teaching-themes/list.ts";
import {
	createSocialTeachingThemeQuestionsDao,
	createSocialTeachingThemeQuestionsService,
} from "./features/social-teaching-themes/questions/list.ts";
import {
	createGetStateOfLifeCategoryByKeyDao,
	createGetStateOfLifeCategoryByKeyService,
} from "./features/state-of-life-categories/get-by-key.ts";
import {
	createListStateOfLifeCategoriesDao,
	createListStateOfLifeCategoriesService,
} from "./features/state-of-life-categories/list.ts";
import {
	createCategoryStatesOfLifeDao,
	createCategoryStatesOfLifeService,
} from "./features/state-of-life-categories/states-of-life/list.ts";
import {
	createGetDutyByIdDao,
	createGetDutyByIdService,
} from "./features/states-of-life/examination/duties/get-by-id.ts";
import {
	createListDutiesDao,
	createListDutiesService,
} from "./features/states-of-life/examination/duties/list.ts";
import {
	createDutyQuestionsDao,
	createDutyQuestionsService,
} from "./features/states-of-life/examination/duties/questions/list.ts";
import {
	createGetStateOfLifeExaminationDao,
	createGetStateOfLifeExaminationService,
} from "./features/states-of-life/examination/get-by-state-of-life-key.ts";
import {
	createGetStateOfLifeByKeyDao,
	createGetStateOfLifeByKeyService,
} from "./features/states-of-life/get-by-key.ts";
import {
	createListStatesOfLifeDao,
	createListStatesOfLifeService,
} from "./features/states-of-life/list.ts";
import apiRoutes from "./plugins/api.ts";
import dbPlugin, { type DbOptions } from "./plugins/db.ts";
import { successResponse } from "./shared/success-response.ts";

// Everything the app needs from the outside. Only server.ts reads process.env.
export interface AppOptions extends FastifyServerOptions {
	databaseUrl: string;
	databaseOptions?: Omit<DbOptions, "connectionString">;
	corsAllowedOrigins?: string;
	overview: { swagger: boolean; fastify: boolean };
}

type FatifyOverview = FastifyPluginCallback<FastifyOverviewOptions>;

const req = createRequire(import.meta.url);
const pkg: { name: string; description: string; version: string } =
	req("../package.json");

export function buildApp({
	databaseUrl,
	databaseOptions,
	corsAllowedOrigins,
	overview,
	...fastifyOpts
}: AppOptions) {
	const origins = parseCorsOrigins(corsAllowedOrigins);
	const app = Fastify(fastifyOpts);

	if (overview.fastify) {
		const overview: FatifyOverview = req("fastify-overview");
		app.register(overview, {
			exposeRoute: true,
		});
	}

	if (overview.fastify || overview.swagger) {
		app.addHook("onRoute", (routeOptions) => {
			if (
				routeOptions.url === "/fastify-overview-ui" ||
				routeOptions.url.startsWith("/fastify-overview-ui/") ||
				routeOptions.url === "/api/documentation" ||
				routeOptions.url.startsWith("/api/documentation/")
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

	if (overview.swagger) {
		app.register(Swagger, {
			openapi: {
				openapi: "3.0.0",
				info: {
					title: pkg.name,
					description: pkg.description,
					version: pkg.version,
				},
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
		app.register(SwaggerUI, {
			routePrefix: "/api/documentation",
			staticCSP: true,
		});
	}

	if (overview.fastify) {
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
			listStateOfLifeCategoriesService: createListStateOfLifeCategoriesService(
				createListStateOfLifeCategoriesDao(db),
			),
			getStateOfLifeCategoryByKeyService:
				createGetStateOfLifeCategoryByKeyService(
					createGetStateOfLifeCategoryByKeyDao(db),
				),
			categoryStatesOfLifeService: createCategoryStatesOfLifeService(
				createCategoryStatesOfLifeDao(db),
			),
			listStatesOfLifeService: createListStatesOfLifeService(
				createListStatesOfLifeDao(db),
			),
			getStateOfLifeByKeyService: createGetStateOfLifeByKeyService(
				createGetStateOfLifeByKeyDao(db),
			),
			getStateOfLifeExaminationService: createGetStateOfLifeExaminationService(
				createGetStateOfLifeExaminationDao(db),
			),
			listDutiesService: createListDutiesService(createListDutiesDao(db)),
			getDutyByIdService: createGetDutyByIdService(createGetDutyByIdDao(db)),
			dutyQuestionsService: createDutyQuestionsService(
				createDutyQuestionsDao(db),
			),
			listGospelSayingsService: createListGospelSayingsService(
				createListGospelSayingsDao(db),
			),
			getGospelSayingByIdService: createGetGospelSayingByIdService(
				createGetGospelSayingByIdDao(db),
			),
			gospelSayingQuestionsService: createGospelSayingQuestionsService(
				createGospelSayingQuestionsDao(db),
			),
			prepQuestionsService: createPrepQuestionsService(
				createPrepQuestionsDao(db),
			),
			listSocialTeachingThemesService: createListSocialTeachingThemesService(
				createListSocialTeachingThemesDao(db),
			),
			getSocialTeachingThemeByIdService:
				createGetSocialTeachingThemeByIdService(
					createGetSocialTeachingThemeByIdDao(db),
				),
			socialTeachingThemeQuestionsService:
				createSocialTeachingThemeQuestionsService(
					createSocialTeachingThemeQuestionsDao(db),
				),
			listCommandmentsService: createListCommandmentsService(
				createListCommandmentsDao(db),
			),
			getCommandmentByNumberService: createGetCommandmentByNumberService(
				createGetCommandmentByNumberDao(db),
			),
			commandmentQuestionsService: createCommandmentQuestionsService(
				createCommandmentQuestionsDao(db),
			),
			listChurchPreceptsService: createListChurchPreceptsService(
				createListChurchPreceptsDao(db),
			),
			getChurchPreceptByIdService: createGetChurchPreceptByIdService(
				createGetChurchPreceptByIdDao(db),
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
