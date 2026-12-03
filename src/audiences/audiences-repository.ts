import type { Conn } from "#db/types.ts";
export function createAudiencesRepository(db: Conn) {
	const query = () =>
		db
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
			]);
	return {
		list: () => query().orderBy("audiences.title").execute(),
		getByKey: (key: string) =>
			query().where("audiences.key", "=", key).executeTakeFirst(),
	};
}
export type AudiencesRepository = ReturnType<typeof createAudiencesRepository>;
