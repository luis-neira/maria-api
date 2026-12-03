import type { Conn } from "#db/types.ts";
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
			return db
				.selectFrom("audiences")
				.leftJoin(
					"audienceExaminations",
					"audienceExaminations.audienceKey",
					"audiences.key",
				)
				.select([
					"audiences.key",
					"audiences.audienceCategoryKey",
					"audiences.title",
					"audienceExaminations.id as examinationId",
				])
				.where("audiences.audienceCategoryKey", "=", key)
				.orderBy("audiences.title")
				.execute();
		},
	};
}
export type CategoryAudiencesRepository = ReturnType<
	typeof createCategoryAudiencesRepository
>;
