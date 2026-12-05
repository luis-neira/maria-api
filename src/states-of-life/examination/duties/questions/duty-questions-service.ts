import { AppError } from "../../../../errors.ts";
import type { DutyQuestionsDao } from "./duty-questions-dao.ts";

export function createDutyQuestionsService(dao: DutyQuestionsDao) {
	return {
		async listByStateOfLifeKeyAndDutyId(key: string, id: number) {
			const questions = await dao.listByStateOfLifeKeyAndDutyId(key, id);

			if (!questions) {
				throw new AppError("NOT_FOUND", `Duty ${id} not found.`);
			}

			return questions;
		},
	};
}

export type DutyQuestionsService = ReturnType<
	typeof createDutyQuestionsService
>;
