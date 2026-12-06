import { AppError } from "#shared/errors.ts";

type StateOfLifeExamination = {
	id: number;
	stateOfLifeKey: string;
	title: string;
};

export interface SolExaminationDao {
	getByStateOfLifeKey(key: string): Promise<StateOfLifeExamination | undefined>;
}

export function createSolExaminationService(dao: SolExaminationDao) {
	return {
		async getByStateOfLifeKey(key: string) {
			const examination = await dao.getByStateOfLifeKey(key);

			if (!examination) {
				throw new AppError(
					"NOT_FOUND",
					`State of life examination ${key} not found.`,
				);
			}

			return examination;
		},
	};
}

export type SolExaminationService = ReturnType<
	typeof createSolExaminationService
>;
