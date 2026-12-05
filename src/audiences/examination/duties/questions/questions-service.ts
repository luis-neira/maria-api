import { AppError } from "../../../../errors.ts";
import type { DutyQuestionsDao } from "./questions-dao.ts";

export function createDutyQuestionsService(dao: DutyQuestionsDao) {
	return {
		async listByAudienceKeyAndDutyId(key: string, id: number) {
			const questions = await dao.listByAudienceKeyAndDutyId(key, id);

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
