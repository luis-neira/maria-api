import { AppError } from "../../../errors.ts";
import type { GospelSayingQuestionsRepository } from "./gospel-saying-questions-repository.ts";

export function createGospelSayingQuestionsService(
	repository: GospelSayingQuestionsRepository,
) {
	return {
		async listByGospelSayingId(id: number) {
			const questions = await repository.findByGospelSayingId(id);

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
