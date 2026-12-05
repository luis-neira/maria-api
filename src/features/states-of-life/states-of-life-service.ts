import { AppError } from "#shared/errors.ts";

type StateOfLife = {
	key: string;
	stateOfLifeCategoryKey: string;
	title: string;
};

export interface StatesOfLifeDao {
	list(): Promise<StateOfLife[]>;
	getByKey(key: string): Promise<StateOfLife | undefined>;
}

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
