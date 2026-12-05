import { AppError } from "../errors.ts";
import type { SocialTeachingThemesDao } from "./social-teaching-themes-dao.ts";

export function createSocialTeachingThemesService(
	repository: SocialTeachingThemesDao,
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
