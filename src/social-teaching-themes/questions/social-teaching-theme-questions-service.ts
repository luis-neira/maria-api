import { AppError } from "../../errors.ts";
import type { SocialTeachingThemeQuestionsRepository } from "./social-teaching-theme-questions-repository.ts";

export function createSocialTeachingThemeQuestionsService(
	repository: SocialTeachingThemeQuestionsRepository,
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
