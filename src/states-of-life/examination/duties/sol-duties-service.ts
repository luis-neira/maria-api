import { AppError } from "../../../errors.ts";
import type { SolDutiesDao } from "./sol-duties-dao.ts";

export function createSolDutiesService(dao: SolDutiesDao) {
	return {
		async getByStateOfLifeKeyAndId(key: string, id: number) {
			const duty = await dao.getByStateOfLifeKeyAndId(key, id);

			if (!duty) {
				throw new AppError("NOT_FOUND", `Duty ${id} not found.`);
			}

			return duty;
		},
		async listByStateOfLifeKey(key: string) {
			const duties = await dao.listByStateOfLifeKey(key);

			if (!duties) {
				throw new AppError(
					"NOT_FOUND",
					`State of life examination ${key} not found.`,
				);
			}

			return duties;
		},
	};
}

export type SolDutiesService = ReturnType<typeof createSolDutiesService>;
