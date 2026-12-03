import { AppError } from "../../../errors.ts";
import type { GospelSayingQuestionsRepository } from "./gospel-saying-questions-repository.ts";

export function createGospelSayingQuestionsService(
	repository: GospelSayingQuestionsRepository,
) {
	return {
		async listBySayingNumber(number: number) {
			const questions = await repository.findBySayingNumber(number);

			if (!questions) {
				throw new AppError("NOT_FOUND", `Gospel saying ${number} not found.`);
			}

			return questions;
		},
	};
}
export type GospelSayingQuestionsService = ReturnType<
	typeof createGospelSayingQuestionsService
>;
