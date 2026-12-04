import { AppError } from "../../../errors.ts";
import type { DutiesRepository } from "./duties-repository.ts";

export function createDutiesService(repository: DutiesRepository) {
	return {
		async getByAudienceKeyAndId(key: string, id: number) {
			const duty = await repository.getByAudienceKeyAndId(key, id);

			if (!duty) {
				throw new AppError("NOT_FOUND", `Duty ${id} not found.`);
			}

			return duty;
		},
		async listByAudienceKey(key: string) {
			const duties = await repository.listByAudienceKey(key);

			if (!duties) {
				throw new AppError(
					"NOT_FOUND",
					`Audience examination ${key} not found.`,
				);
			}

			return duties;
		},
	};
}

export type DutiesService = ReturnType<typeof createDutiesService>;
