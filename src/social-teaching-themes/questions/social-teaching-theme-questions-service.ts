import { AppError } from "../../errors.ts";
import type { SocialTeachingThemeQuestionsDao } from "./social-teaching-theme-questions-dao.ts";

export function createSocialTeachingThemeQuestionsService(
	repository: SocialTeachingThemeQuestionsDao,
) {
	return {
		async listbyThemeId(id: number) {
			const questions = await repository.findByThemeId(id);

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
