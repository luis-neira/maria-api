import { AppError } from "#shared/errors.ts";

type GospelSayingQuestion = {
	id: number;
	orderOfPenanceGospelSayingId: number;
	displayOrder: number;
	text: string;
};

export interface GospelSayingQuestionsDao {
	findByGospelSayingId(id: number): Promise<GospelSayingQuestion[] | undefined>;
}

export function createGospelSayingQuestionsService(
	dao: GospelSayingQuestionsDao,
) {
	return {
		async listByGospelSayingId(id: number) {
			const questions = await dao.findByGospelSayingId(id);

			if (!questions) {
				throw new AppError("NOT_FOUND", `Gospel saying ${id} not found.`);
			}

			return questions;
		},
	};
}

export type GospelSayingQuestionsService = ReturnType<
	typeof createGospelSayingQuestionsService
>;
