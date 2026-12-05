import { AppError } from "../../errors.ts";
import type { ExaminationDao } from "./examination-dao.ts";

export function createExaminationService(dao: ExaminationDao) {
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

export type ExaminationService = ReturnType<typeof createExaminationService>;
