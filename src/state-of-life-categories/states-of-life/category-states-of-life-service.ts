import { AppError } from "#shared/errors.ts";
import type { CategoryStatesOfLifeDao } from "./category-states-of-life-dao.ts";

export function createCategoryStatesOfLifeService(
	dao: CategoryStatesOfLifeDao,
) {
	return {
		async listByCategoryKey(key: string) {
			const statesOfLife = await dao.listByCategoryKey(key);

			if (!statesOfLife) {
				throw new AppError(
					"NOT_FOUND",
					`State of life category ${key} not found.`,
				);
			}

			return statesOfLife;
		},
	};
}

export type CategoryStatesOfLifeService = ReturnType<
	typeof createCategoryStatesOfLifeService
>;
