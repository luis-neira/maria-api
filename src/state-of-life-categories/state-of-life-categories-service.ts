import { AppError } from "#shared/errors.ts";
import type { StateOfLifeCategoriesDao } from "./state-of-life-categories-dao.ts";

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
