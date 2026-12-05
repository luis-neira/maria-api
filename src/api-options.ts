import type { ChurchPreceptsService } from "./church-precepts/church-precepts-service.ts";
import type { ChurchPreceptQuestionsService } from "./church-precepts/questions/church-precept-questions-service.ts";
import type { CommandmentsService } from "./commandments/commandments-service.ts";
import type { CommandmentQuestionsService } from "./commandments/questions/commandment-questions-service.ts";
import type { GospelSayingsService } from "./order-of-penance/gospel-sayings/gospel-sayings-service.ts";
import type { GospelSayingQuestionsService } from "./order-of-penance/gospel-sayings/questions/gospel-saying-questions-service.ts";
import type { OopPrepQuestionsService } from "./order-of-penance/prep-questions/oop-prep-questions-service.ts";
import type { successResponse } from "./shared/success-response.ts";
import type { SocialTeachingThemeQuestionsService } from "./social-teaching-themes/questions/social-teaching-theme-questions-service.ts";
import type { SocialTeachingThemesService } from "./social-teaching-themes/social-teaching-themes-service.ts";
import type { StateOfLifeCategoriesService } from "./state-of-life-categories/state-of-life-categories-service.ts";
import type { CategoryStatesOfLifeService } from "./state-of-life-categories/states-of-life/category-states-of-life-service.ts";
import type { DutyQuestionsService } from "./states-of-life/examination/duties/questions/duty-questions-service.ts";
import type { SolDutiesService } from "./states-of-life/examination/duties/sol-duties-service.ts";
import type { SolExaminationService } from "./states-of-life/examination/sol-examination-service.ts";
import type { StatesOfLifeService } from "./states-of-life/states-of-life-service.ts";

export interface ApiOptions {
	responses: { success: typeof successResponse };
	stateOfLifeCategories: StateOfLifeCategoriesService;
	categoryStatesOfLife: CategoryStatesOfLifeService;
	statesOfLife: StatesOfLifeService;
	solExamination: SolExaminationService;
	solDuties: SolDutiesService;
	dutyQuestions: DutyQuestionsService;
	oopPrepQuestions: OopPrepQuestionsService;
	gospelSayings: GospelSayingsService;
	gospelSayingQuestions: GospelSayingQuestionsService;
	socialTeachingThemes: SocialTeachingThemesService;
	socialTeachingThemeQuestions: SocialTeachingThemeQuestionsService;
	commandments: CommandmentsService;
	commandmentQuestions: CommandmentQuestionsService;
	churchPrecepts: ChurchPreceptsService;
	churchPreceptQuestions: ChurchPreceptQuestionsService;
}
