import { AppError } from "../../../../errors.ts";
import type { DutyQuestionsRepository } from "./questions-repository.ts";

export function createDutyQuestionsService(
	repository: DutyQuestionsRepository,
) {
	return {
		async listByAudienceKeyAndDutyId(key: string, id: number) {
			const questions = await repository.listByAudienceKeyAndDutyId(key, id);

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
