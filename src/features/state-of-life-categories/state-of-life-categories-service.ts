import { AppError } from "#shared/errors.ts";

type StateOfLifeCategory = {
	key: string;
	title: string;
};

export interface StateOfLifeCategoriesDao {
	list(): Promise<StateOfLifeCategory[]>;
	getByKey(key: string): Promise<StateOfLifeCategory | undefined>;
}

export function createStateOfLifeCategoriesService(
	dao: StateOfLifeCategoriesDao,
) {
	return {
		async list() {
			return dao.list();
		},
		async getByKey(key: string) {
			const category = await dao.getByKey(key);

			if (!category) {
				throw new AppError(
					"NOT_FOUND",
					`State of life category ${key} not found.`,
				);
			}

			return category;
		},
	};
}

export type StateOfLifeCategoriesService = ReturnType<
	typeof createStateOfLifeCategoriesService
>;
