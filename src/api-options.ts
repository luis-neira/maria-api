import type { Conn } from "#db/types.ts";
import { createGetChurchPreceptByIdDao } from "./features/church-precepts/get-by-id/get-church-precept-by-id-dao.ts";
import {
	createGetChurchPreceptByIdService,
	type GetChurchPreceptByIdService,
} from "./features/church-precepts/get-by-id/get-church-precept-by-id-service.ts";
import { createListChurchPreceptsDao } from "./features/church-precepts/list/list-church-precepts-dao.ts";
import {
	createListChurchPreceptsService,
	type ListChurchPreceptsService,
} from "./features/church-precepts/list/list-church-precepts-service.ts";
import { createChurchPreceptQuestionsDao } from "./features/church-precepts/questions/list/church-precept-questions-dao.ts";
import {
	type ChurchPreceptQuestionsService,
	createChurchPreceptQuestionsService,
} from "./features/church-precepts/questions/list/church-precept-questions-service.ts";
import {
	createGetCommandmentByNumberDao,
	createGetCommandmentByNumberService,
	type GetCommandmentByNumberService,
} from "./features/commandments/get-by-number.ts";
import {
	createListCommandmentsDao,
	createListCommandmentsService,
	type ListCommandmentsService,
} from "./features/commandments/list.ts";
import {
	type CommandmentQuestionsService,
	createCommandmentQuestionsDao,
	createCommandmentQuestionsService,
} from "./features/commandments/questions/list.ts";
import {
	createGetGospelSayingByIdDao,
	createGetGospelSayingByIdService,
	type GetGospelSayingByIdService,
} from "./features/order-of-penance/gospel-sayings/get-by-id.ts";
import {
	createListGospelSayingsDao,
	createListGospelSayingsService,
	type ListGospelSayingsService,
} from "./features/order-of-penance/gospel-sayings/list.ts";
import {
	createGospelSayingQuestionsDao,
	createGospelSayingQuestionsService,
	type GospelSayingQuestionsService,
} from "./features/order-of-penance/gospel-sayings/questions/list.ts";
import {
	createPrepQuestionsDao,
	createPrepQuestionsService,
	type PrepQuestionsService,
} from "./features/order-of-penance/prep-questions/list.ts";
import {
	createGetSocialTeachingThemeByIdDao,
	createGetSocialTeachingThemeByIdService,
	type GetSocialTeachingThemeByIdService,
} from "./features/social-teaching-themes/get-by-id.ts";
import {
	createListSocialTeachingThemesDao,
	createListSocialTeachingThemesService,
	type ListSocialTeachingThemesService,
} from "./features/social-teaching-themes/list.ts";
import {
	createSocialTeachingThemeQuestionsDao,
	createSocialTeachingThemeQuestionsService,
	type SocialTeachingThemeQuestionsService,
} from "./features/social-teaching-themes/questions/list.ts";
import {
	createGetStateOfLifeCategoryByKeyDao,
	createGetStateOfLifeCategoryByKeyService,
	type GetStateOfLifeCategoryByKeyService,
} from "./features/state-of-life-categories/get-by-key.ts";
import {
	createListStateOfLifeCategoriesDao,
	createListStateOfLifeCategoriesService,
	type ListStateOfLifeCategoriesService,
} from "./features/state-of-life-categories/list.ts";
import {
	type CategoryStatesOfLifeService,
	createCategoryStatesOfLifeDao,
	createCategoryStatesOfLifeService,
} from "./features/state-of-life-categories/states-of-life/list.ts";
import {
	createGetDutyByIdDao,
	createGetDutyByIdService,
	type GetDutyByIdService,
} from "./features/states-of-life/examination/duties/get-by-id.ts";
import {
	createListDutiesDao,
	createListDutiesService,
	type ListDutiesService,
} from "./features/states-of-life/examination/duties/list.ts";
import {
	createDutyQuestionsDao,
	createDutyQuestionsService,
	type DutyQuestionsService,
} from "./features/states-of-life/examination/duties/questions/list.ts";
import {
	createGetStateOfLifeExaminationDao,
	createGetStateOfLifeExaminationService,
	type GetStateOfLifeExaminationService,
} from "./features/states-of-life/examination/get-by-state-of-life-key.ts";
import {
	createExaminationCatalogDao,
	createListExaminationCatalogService,
	type ListExaminationCatalogService,
} from "./features/states-of-life/examination-catalog/list.ts";
import {
	createGetStateOfLifeByKeyDao,
	createGetStateOfLifeByKeyService,
	type GetStateOfLifeByKeyService,
} from "./features/states-of-life/get-by-key.ts";
import {
	createListStatesOfLifeDao,
	createListStatesOfLifeService,
	type ListStatesOfLifeService,
} from "./features/states-of-life/list.ts";
import { successResponse } from "./shared/success-response.ts";

export interface ApiOptions {
	responses: { success: typeof successResponse };
	listStateOfLifeCategoriesService: ListStateOfLifeCategoriesService;
	getStateOfLifeCategoryByKeyService: GetStateOfLifeCategoryByKeyService;
	categoryStatesOfLifeService: CategoryStatesOfLifeService;
	listStatesOfLifeService: ListStatesOfLifeService;
	getStateOfLifeByKeyService: GetStateOfLifeByKeyService;
	listExaminationCatalogService: ListExaminationCatalogService;
	getStateOfLifeExaminationService: GetStateOfLifeExaminationService;
	listDutiesService: ListDutiesService;
	getDutyByIdService: GetDutyByIdService;
	dutyQuestionsService: DutyQuestionsService;
	prepQuestionsService: PrepQuestionsService;
	listGospelSayingsService: ListGospelSayingsService;
	getGospelSayingByIdService: GetGospelSayingByIdService;
	gospelSayingQuestionsService: GospelSayingQuestionsService;
	listSocialTeachingThemesService: ListSocialTeachingThemesService;
	getSocialTeachingThemeByIdService: GetSocialTeachingThemeByIdService;
	socialTeachingThemeQuestionsService: SocialTeachingThemeQuestionsService;
	listCommandmentsService: ListCommandmentsService;
	getCommandmentByNumberService: GetCommandmentByNumberService;
	commandmentQuestionsService: CommandmentQuestionsService;
	listChurchPreceptsService: ListChurchPreceptsService;
	getChurchPreceptByIdService: GetChurchPreceptByIdService;
	churchPreceptQuestionsService: ChurchPreceptQuestionsService;
}

export function createApiOptions(db: Conn): ApiOptions {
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
		listExaminationCatalogService: createListExaminationCatalogService(
			createExaminationCatalogDao(db),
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
		getSocialTeachingThemeByIdService: createGetSocialTeachingThemeByIdService(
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
}
