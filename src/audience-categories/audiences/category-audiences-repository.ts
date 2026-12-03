import type { Conn } from "#db/types.ts";
import { audiencesQuery } from "#src/audiences/audiences-repository.ts";

export function createCategoryAudiencesRepository(db: Conn) {
	return {
		async listByCategoryKey(key: string) {
			const category = await db
				.selectFrom("audienceCategories")
				.select("key")
				.where("key", "=", key)
				.executeTakeFirst();

			if (!category) {
				return undefined;
			}

			return audiencesQuery(db)
				.where("audiences.audienceCategoryKey", "=", key)
				.orderBy("audiences.title")
				.execute();
		},
	};
}

export type CategoryAudiencesRepository = ReturnType<
	typeof createCategoryAudiencesRepository
>;
