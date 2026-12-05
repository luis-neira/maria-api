import { AppError } from "#shared/errors.ts";

type SocialTeachingQuestion = {
	id: number;
	socialTeachingThemeId: number;
	displayOrder: number;
	text: string;
};

export interface SocialTeachingThemeQuestionsDao {
	findByThemeId(id: number): Promise<SocialTeachingQuestion[] | undefined>;
}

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
