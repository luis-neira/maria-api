import type { ChurchPreceptsService } from "./features/church-precepts/church-precepts-service.ts";
import type { ChurchPreceptQuestionsService } from "./features/church-precepts/questions/church-precept-questions-service.ts";
import type { CommandmentsService } from "./features/commandments/commandments-service.ts";
import type { CommandmentQuestionsService } from "./features/commandments/questions/commandment-questions-service.ts";
import type { GospelSayingsService } from "./features/order-of-penance/gospel-sayings/gospel-sayings-service.ts";
import type { GospelSayingQuestionsService } from "./features/order-of-penance/gospel-sayings/questions/gospel-saying-questions-service.ts";
import type { OopPrepQuestionsService } from "./features/order-of-penance/prep-questions/oop-prep-questions-service.ts";
import type { SocialTeachingThemeQuestionsService } from "./features/social-teaching-themes/questions/social-teaching-theme-questions-service.ts";
import type { SocialTeachingThemesService } from "./features/social-teaching-themes/social-teaching-themes-service.ts";
import type { StateOfLifeCategoriesService } from "./features/state-of-life-categories/state-of-life-categories-service.ts";
import type { CategoryStatesOfLifeService } from "./features/state-of-life-categories/states-of-life/category-states-of-life-service.ts";
import type { DutyQuestionsService } from "./features/states-of-life/examination/duties/questions/duty-questions-service.ts";
import type { SolDutiesService } from "./features/states-of-life/examination/duties/sol-duties-service.ts";
import type { SolExaminationService } from "./features/states-of-life/examination/sol-examination-service.ts";
import type { StatesOfLifeService } from "./features/states-of-life/states-of-life-service.ts";
import type { successResponse } from "./shared/success-response.ts";

export interface ApiOptions {
	responses: { success: typeof successResponse };
	stateOfLifeCategoriesService: StateOfLifeCategoriesService;
	categoryStatesOfLifeService: CategoryStatesOfLifeService;
	statesOfLifeService: StatesOfLifeService;
	solExaminationService: SolExaminationService;
	solDutiesService: SolDutiesService;
	dutyQuestionsService: DutyQuestionsService;
	oopPrepQuestionsService: OopPrepQuestionsService;
	gospelSayingsService: GospelSayingsService;
	gospelSayingQuestionsService: GospelSayingQuestionsService;
	socialTeachingThemesService: SocialTeachingThemesService;
	socialTeachingThemeQuestionsService: SocialTeachingThemeQuestionsService;
	commandmentsService: CommandmentsService;
	commandmentQuestionsService: CommandmentQuestionsService;
	churchPreceptsService: ChurchPreceptsService;
	churchPreceptQuestionsService: ChurchPreceptQuestionsService;
}
