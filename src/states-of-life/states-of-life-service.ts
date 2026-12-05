import { AppError } from "#shared/errors.ts";
import type { StatesOfLifeDao } from "./states-of-life-dao.ts";

export function createStatesOfLifeService(dao: StatesOfLifeDao) {
	return {
		async list() {
			return dao.list();
		},
		async getByKey(key: string) {
			const stateOfLife = await dao.getByKey(key);

			if (!stateOfLife) {
				throw new AppError("NOT_FOUND", `State of life ${key} not found.`);
			}

			return stateOfLife;
		},
	};
}

export type StatesOfLifeService = ReturnType<typeof createStatesOfLifeService>;
