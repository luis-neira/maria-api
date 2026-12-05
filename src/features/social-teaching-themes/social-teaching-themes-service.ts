import { AppError } from "#shared/errors.ts";

type SocialTeachingTheme = {
	id: number;
	title: string;
	displayOrder: number;
};

export interface SocialTeachingThemesDao {
	list(): Promise<SocialTeachingTheme[]>;
	getById(id: number): Promise<SocialTeachingTheme | undefined>;
}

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
