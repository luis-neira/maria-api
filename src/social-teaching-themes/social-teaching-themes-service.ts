import { AppError } from "../errors.ts";
import type { SocialTeachingThemesRepository } from "./social-teaching-themes-repository.ts";

export function createSocialTeachingThemesService(
	repository: SocialTeachingThemesRepository,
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
					`Social Teaching theme ${id} not found.`,
				);
			}

			return theme;
		},
	};
}

export type SocialTeachingThemesService = ReturnType<
	typeof createSocialTeachingThemesService
>;
