import { AppError } from "../../errors.ts";
import type { CatholicSocialTeachingThemeQuestionsRepository } from "./catholic-social-teaching-theme-questions-repository.ts";

export function createCatholicSocialTeachingThemeQuestionsService(
	repository: CatholicSocialTeachingThemeQuestionsRepository,
) {
	return {
		async listbyThemeId(id: number) {
			const questions = await repository.findByThemeId(id);

			if (!questions) {
				throw new AppError(
					"NOT_FOUND",
					`Catholic Social Teaching theme ${id} not found.`,
				);
			}

			return questions;
		},
	};
}

export type CatholicSocialTeachingThemeQuestionsService = ReturnType<
	typeof createCatholicSocialTeachingThemeQuestionsService
>;
