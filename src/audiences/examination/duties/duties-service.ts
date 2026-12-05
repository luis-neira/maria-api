import { AppError } from "../../../errors.ts";
import type { DutiesDao } from "./duties-dao.ts";

export function createDutiesService(dao: DutiesDao) {
	return {
		async getByAudienceKeyAndId(key: string, id: number) {
			const duty = await dao.getByAudienceKeyAndId(key, id);

			if (!duty) {
				throw new AppError("NOT_FOUND", `Duty ${id} not found.`);
			}

			return duty;
		},
		async listByAudienceKey(key: string) {
			const duties = await dao.listByAudienceKey(key);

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
