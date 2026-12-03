import { audienceWithLinks } from "../../audiences/audiences-service.ts";
import { AppError } from "../../errors.ts";
import type { CategoryAudiencesRepository } from "./category-audiences-repository.ts";

export function createCategoryAudiencesService(
	repository: CategoryAudiencesRepository,
) {
	return {
		async listByCategoryKey(key: string) {
			const audiences = await repository.listByCategoryKey(key);

			if (!audiences) {
				throw new AppError("NOT_FOUND", `Audience category ${key} not found.`);
			}

			return audiences.map(audienceWithLinks);
		},
	};
}

export type CategoryAudiencesService = ReturnType<
	typeof createCategoryAudiencesService
>;
