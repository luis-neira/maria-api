import type { Conn } from '#db/types.ts'
import { createGetChurchPreceptByIdDao } from './features/church-precepts/get-by-id/get-church-precept-by-id-dao.ts'
import {
  createGetChurchPreceptByIdApi,
  type GetChurchPreceptByIdApi
} from './features/church-precepts/get-by-id/get-church-precept-by-id-service.ts'
import { createListChurchPreceptsDao } from './features/church-precepts/list/list-church-precepts-dao.ts'
import {
  createListChurchPreceptsApi,
  type ListChurchPreceptsApi
} from './features/church-precepts/list/list-church-precepts-service.ts'
import { createChurchPreceptQuestionsDao } from './features/church-precepts/questions/list/church-precept-questions-dao.ts'
import {
  type ChurchPreceptQuestionsApi,
  createChurchPreceptQuestionsApi
} from './features/church-precepts/questions/list/church-precept-questions-service.ts'
import {
  createGetCommandmentByNumberApi,
  createGetCommandmentByNumberDao,
  type GetCommandmentByNumberApi
} from './features/commandments/get-by-number.ts'
import {
  createListCommandmentsApi,
  createListCommandmentsDao,
  type ListCommandmentsApi
} from './features/commandments/list.ts'
import {
  type CommandmentQuestionsApi,
  createCommandmentQuestionsApi,
  createCommandmentQuestionsDao
} from './features/commandments/questions/list.ts'
import {
  createGetGospelSayingByIdApi,
  createGetGospelSayingByIdDao,
  type GetGospelSayingByIdApi
} from './features/order-of-penance/gospel-sayings/get-by-id.ts'
import {
  createListGospelSayingsApi,
  createListGospelSayingsDao,
  type ListGospelSayingsApi
} from './features/order-of-penance/gospel-sayings/list.ts'
import {
  createGospelSayingQuestionsApi,
  createGospelSayingQuestionsDao,
  type GospelSayingQuestionsApi
} from './features/order-of-penance/gospel-sayings/questions/list.ts'
import {
  createPrepQuestionsApi,
  createPrepQuestionsDao,
  type PrepQuestionsApi
} from './features/order-of-penance/prep-questions/list.ts'
import {
  createGetSocialTeachingThemeByIdApi,
  createGetSocialTeachingThemeByIdDao,
  type GetSocialTeachingThemeByIdApi
} from './features/social-teaching-themes/get-by-id.ts'
import {
  createListSocialTeachingThemesApi,
  createListSocialTeachingThemesDao,
  type ListSocialTeachingThemesApi
} from './features/social-teaching-themes/list.ts'
import {
  createSocialTeachingThemeQuestionsApi,
  createSocialTeachingThemeQuestionsDao,
  type SocialTeachingThemeQuestionsApi
} from './features/social-teaching-themes/questions/list.ts'
import {
  createGetStateOfLifeCategoryByKeyApi,
  createGetStateOfLifeCategoryByKeyDao,
  type GetStateOfLifeCategoryByKeyApi
} from './features/state-of-life-categories/get-by-key.ts'
import {
  createListStateOfLifeCategoriesApi,
  createListStateOfLifeCategoriesDao,
  type ListStateOfLifeCategoriesApi
} from './features/state-of-life-categories/list.ts'
import {
  type CategoryStatesOfLifeApi,
  createCategoryStatesOfLifeApi,
  createCategoryStatesOfLifeDao
} from './features/state-of-life-categories/states-of-life/list.ts'
import {
  createGetDutyByIdApi,
  createGetDutyByIdDao,
  type GetDutyByIdApi
} from './features/states-of-life/examination/duties/get-by-id.ts'
import {
  createListDutiesApi,
  createListDutiesDao,
  type ListDutiesApi
} from './features/states-of-life/examination/duties/list.ts'
import {
  createDutyQuestionsApi,
  createDutyQuestionsDao,
  type DutyQuestionsApi
} from './features/states-of-life/examination/duties/questions/list.ts'
import {
  createGetStateOfLifeExaminationApi,
  createGetStateOfLifeExaminationDao,
  type GetStateOfLifeExaminationApi
} from './features/states-of-life/examination/get-by-state-of-life-key.ts'
import {
  createExaminationCatalogDao,
  createListExaminationCatalogApi,
  type ListExaminationCatalogApi
} from './features/states-of-life/examination-catalog/list.ts'
import {
  createGetStateOfLifeByKeyApi,
  createGetStateOfLifeByKeyDao,
  type GetStateOfLifeByKeyApi
} from './features/states-of-life/get-by-key.ts'
import {
  createListStatesOfLifeApi,
  createListStatesOfLifeDao,
  type ListStatesOfLifeApi
} from './features/states-of-life/list.ts'
import { successResponse } from './shared/success-response.ts'

export interface ApiOptions {
  responses: { success: typeof successResponse }
  listStateOfLifeCategoriesService: ListStateOfLifeCategoriesApi
  getStateOfLifeCategoryByKeyService: GetStateOfLifeCategoryByKeyApi
  categoryStatesOfLifeService: CategoryStatesOfLifeApi
  listStatesOfLifeService: ListStatesOfLifeApi
  getStateOfLifeByKeyService: GetStateOfLifeByKeyApi
  listExaminationCatalogService: ListExaminationCatalogApi
  getStateOfLifeExaminationService: GetStateOfLifeExaminationApi
  listDutiesService: ListDutiesApi
  getDutyByIdService: GetDutyByIdApi
  dutyQuestionsService: DutyQuestionsApi
  prepQuestionsService: PrepQuestionsApi
  listGospelSayingsService: ListGospelSayingsApi
  getGospelSayingByIdService: GetGospelSayingByIdApi
  gospelSayingQuestionsService: GospelSayingQuestionsApi
  listSocialTeachingThemesService: ListSocialTeachingThemesApi
  getSocialTeachingThemeByIdService: GetSocialTeachingThemeByIdApi
  socialTeachingThemeQuestionsService: SocialTeachingThemeQuestionsApi
  listCommandmentsService: ListCommandmentsApi
  getCommandmentByNumberService: GetCommandmentByNumberApi
  commandmentQuestionsService: CommandmentQuestionsApi
  listChurchPreceptsService: ListChurchPreceptsApi
  getChurchPreceptByIdService: GetChurchPreceptByIdApi
  churchPreceptQuestionsService: ChurchPreceptQuestionsApi
}

export function createApiOptions(db: Conn): ApiOptions {
  return {
    responses: { success: successResponse },
    listStateOfLifeCategoriesService: createListStateOfLifeCategoriesApi(
      createListStateOfLifeCategoriesDao(db)
    ),
    getStateOfLifeCategoryByKeyService: createGetStateOfLifeCategoryByKeyApi(
      createGetStateOfLifeCategoryByKeyDao(db)
    ),
    categoryStatesOfLifeService: createCategoryStatesOfLifeApi(
      createCategoryStatesOfLifeDao(db)
    ),
    listStatesOfLifeService: createListStatesOfLifeApi(
      createListStatesOfLifeDao(db)
    ),
    getStateOfLifeByKeyService: createGetStateOfLifeByKeyApi(
      createGetStateOfLifeByKeyDao(db)
    ),
    listExaminationCatalogService: createListExaminationCatalogApi(
      createExaminationCatalogDao(db)
    ),
    getStateOfLifeExaminationService: createGetStateOfLifeExaminationApi(
      createGetStateOfLifeExaminationDao(db)
    ),
    listDutiesService: createListDutiesApi(createListDutiesDao(db)),
    getDutyByIdService: createGetDutyByIdApi(createGetDutyByIdDao(db)),
    dutyQuestionsService: createDutyQuestionsApi(createDutyQuestionsDao(db)),
    listGospelSayingsService: createListGospelSayingsApi(
      createListGospelSayingsDao(db)
    ),
    getGospelSayingByIdService: createGetGospelSayingByIdApi(
      createGetGospelSayingByIdDao(db)
    ),
    gospelSayingQuestionsService: createGospelSayingQuestionsApi(
      createGospelSayingQuestionsDao(db)
    ),
    prepQuestionsService: createPrepQuestionsApi(createPrepQuestionsDao(db)),
    listSocialTeachingThemesService: createListSocialTeachingThemesApi(
      createListSocialTeachingThemesDao(db)
    ),
    getSocialTeachingThemeByIdService: createGetSocialTeachingThemeByIdApi(
      createGetSocialTeachingThemeByIdDao(db)
    ),
    socialTeachingThemeQuestionsService: createSocialTeachingThemeQuestionsApi(
      createSocialTeachingThemeQuestionsDao(db)
    ),
    listCommandmentsService: createListCommandmentsApi(
      createListCommandmentsDao(db)
    ),
    getCommandmentByNumberService: createGetCommandmentByNumberApi(
      createGetCommandmentByNumberDao(db)
    ),
    commandmentQuestionsService: createCommandmentQuestionsApi(
      createCommandmentQuestionsDao(db)
    ),
    listChurchPreceptsService: createListChurchPreceptsApi(
      createListChurchPreceptsDao(db)
    ),
    getChurchPreceptByIdService: createGetChurchPreceptByIdApi(
      createGetChurchPreceptByIdDao(db)
    ),
    churchPreceptQuestionsService: createChurchPreceptQuestionsApi(
      createChurchPreceptQuestionsDao(db)
    )
  }
}
