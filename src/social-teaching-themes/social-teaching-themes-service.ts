import { AppError } from "#shared/errors.ts";
import type { SocialTeachingThemesDao } from "./social-teaching-themes-dao.ts";

export function createSocialTeachingThemesService(
	dao: SocialTeachingThemesDao,
) {
	return {
		list() {
			return dao.list();
		},
		async getById(id: number) {
			const theme = await dao.getById(id);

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
