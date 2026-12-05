import type { AudienceCategoriesService } from "./audience-categories/audience-categories-service.ts";
import type { CategoryAudiencesService } from "./audience-categories/audiences/category-audiences-service.ts";
import type { AudiencesService } from "./audiences/audiences-service.ts";
import type { DutiesService } from "./audiences/examination/duties/duties-service.ts";
import type { DutyQuestionsService } from "./audiences/examination/duties/questions/questions-service.ts";
import type { ExaminationService } from "./audiences/examination/examination-service.ts";
import type { ChurchPreceptsService } from "./church-precepts/church-precepts-service.ts";
import type { ChurchPreceptQuestionsService } from "./church-precepts/questions/church-precept-questions-service.ts";
import type { CommandmentsService } from "./commandments/commandments-service.ts";
import type { CommandmentQuestionsService } from "./commandments/questions/commandment-questions-service.ts";
import type { GospelSayingsService } from "./order-of-penance/gospel-sayings/gospel-sayings-service.ts";
import type { GospelSayingQuestionsService } from "./order-of-penance/gospel-sayings/questions/gospel-saying-questions-service.ts";
import type { OopPrepQuestionsService } from "./order-of-penance/prep-questions/oop-prep-questions-service.ts";
import type { SocialTeachingThemeQuestionsService } from "./social-teaching-themes/questions/social-teaching-theme-questions-service.ts";
import type { SocialTeachingThemesService } from "./social-teaching-themes/social-teaching-themes-service.ts";

export interface ApiOptions {
	audienceCategories: AudienceCategoriesService;
	categoryAudiences: CategoryAudiencesService;
	audiences: AudiencesService;
	examination: ExaminationService;
	duties: DutiesService;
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
