import { AppError } from "#shared/errors.ts";

type DutyQuestion = {
	id: number;
	stateOfLifeExaminationDutyId: number;
	displayOrder: number;
	text: string;
};

export interface DutyQuestionsDao {
	listByStateOfLifeKeyAndDutyId(
		key: string,
		id: number,
	): Promise<DutyQuestion[] | undefined>;
}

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
