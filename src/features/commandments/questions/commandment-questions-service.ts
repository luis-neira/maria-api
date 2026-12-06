import { AppError } from "#shared/errors.ts";

type CommandmentQuestion = {
	id: number;
	commandmentNumber: number;
	displayOrder: number;
	text: string;
};

export interface CommandmentQuestionsDao {
	findByCommandmentNumber(
		number: number,
	): Promise<CommandmentQuestion[] | undefined>;
}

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
