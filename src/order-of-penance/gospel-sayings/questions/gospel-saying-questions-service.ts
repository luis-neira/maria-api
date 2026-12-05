import { AppError } from "../../../errors.ts";
import type { GospelSayingQuestionsDao } from "./gospel-saying-questions-dao.ts";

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
