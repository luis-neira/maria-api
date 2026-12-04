import { AppError } from "../../errors.ts";
import type { ExaminationRepository } from "./examination-repository.ts";

export function createExaminationService(repository: ExaminationRepository) {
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
