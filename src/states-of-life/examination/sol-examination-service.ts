import { AppError } from "#shared/errors.ts";
import type { SolExaminationDao } from "./sol-examination-dao.ts";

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
