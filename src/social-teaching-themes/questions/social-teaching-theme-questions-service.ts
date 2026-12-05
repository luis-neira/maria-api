import { AppError } from "#shared/errors.ts";
import type { SocialTeachingThemeQuestionsDao } from "./social-teaching-theme-questions-dao.ts";

export function createSocialTeachingThemeQuestionsService(
	dao: SocialTeachingThemeQuestionsDao,
) {
	return {
		async listbyThemeId(id: number) {
			const questions = await dao.findByThemeId(id);

			if (!questions) {
				throw new AppError(
					"NOT_FOUND",
					`Social Teaching theme ${id} not found.`,
				);
			}

			return questions;
		},
	};
}

export type SocialTeachingThemeQuestionsService = ReturnType<
	typeof createSocialTeachingThemeQuestionsService
>;
