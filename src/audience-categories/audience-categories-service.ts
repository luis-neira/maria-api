import { AppError } from "../errors.ts";
import type { AudienceCategoriesRepository } from "./audience-categories-repository.ts";

export function createAudienceCategoriesService(
	repository: AudienceCategoriesRepository,
) {
	return {
		async list() {
			return repository.list();
		},
		async getByKey(key: string) {
			const category = await repository.getByKey(key);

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
