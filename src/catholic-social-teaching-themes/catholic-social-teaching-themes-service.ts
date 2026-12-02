import { AppError } from "../errors.ts";
import type { CatholicSocialTeachingThemesRepository } from "./catholic-social-teaching-themes-repository.ts";

export function createCatholicSocialTeachingThemesService(
	repository: CatholicSocialTeachingThemesRepository,
) {
	return {
		list() {
			return repository.list();
		},
		async getById(id: number) {
			const theme = await repository.getById(id);

			if (!theme) {
				throw new AppError(
					"NOT_FOUND",
					`Catholic Social Teaching theme ${id} not found.`,
				);
			}

			return theme;
		},
		async listQuestions(id: number) {
			const questions = await repository.listQuestions(id);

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

export type CatholicSocialTeachingThemesService = ReturnType<
	typeof createCatholicSocialTeachingThemesService
>;
