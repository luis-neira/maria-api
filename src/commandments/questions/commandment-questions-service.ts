import { AppError } from "#shared/errors.ts";
import type { CommandmentQuestionsDao } from "./commandment-questions-dao.ts";

export function createCommandmentQuestionsService(
	dao: CommandmentQuestionsDao,
) {
	return {
		async listByCommandmentNumber(number: number) {
			const questions = await dao.findByCommandmentNumber(number);
			if (questions === undefined) {
				throw new AppError("NOT_FOUND", `Commandment ${number} not found.`);
			}
			return questions;
		},
	};
}

export type CommandmentQuestionsService = ReturnType<
	typeof createCommandmentQuestionsService
>;
