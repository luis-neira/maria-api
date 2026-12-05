import { AppError } from "../errors.ts";
import type { AudienceCategoriesDao } from "./audience-categories-dao.ts";

export function createAudienceCategoriesService(dao: AudienceCategoriesDao) {
	return {
		async list() {
			return dao.list();
		},
		async getByKey(key: string) {
			const category = await dao.getByKey(key);

			if (!category) {
				throw new AppError("NOT_FOUND", `Audience category ${key} not found.`);
			}

			return category;
		},
	};
}

export type AudienceCategoriesService = ReturnType<
	typeof createAudienceCategoriesService
>;
