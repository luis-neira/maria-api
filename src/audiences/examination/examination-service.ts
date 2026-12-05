import { AppError } from "../../errors.ts";
import type { ExaminationDao } from "./examination-dao.ts";

export function createExaminationService(repository: ExaminationDao) {
	return {
		async getByAudienceKey(key: string) {
			const examination = await repository.getByAudienceKey(key);

			if (!examination) {
				throw new AppError(
					"NOT_FOUND",
					`Audience examination ${key} not found.`,
				);
			}

			return examination;
		},
	};
}

export type ExaminationService = ReturnType<typeof createExaminationService>;
