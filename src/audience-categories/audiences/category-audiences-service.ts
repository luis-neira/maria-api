import { AppError } from "../../errors.ts";
import type { CategoryAudiencesDao } from "./category-audiences-dao.ts";

export function createCategoryAudiencesService(dao: CategoryAudiencesDao) {
	return {
		async listByCategoryKey(key: string) {
			const audiences = await dao.listByCategoryKey(key);

			if (!audiences) {
				throw new AppError("NOT_FOUND", `Audience category ${key} not found.`);
			}

			return audiences;
		},
	};
}

export type CategoryAudiencesService = ReturnType<
	typeof createCategoryAudiencesService
>;
