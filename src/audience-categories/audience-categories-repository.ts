import type { Conn } from "#db/types.ts";

export function createAudienceCategoriesRepository(db: Conn) {
	return {
		list: () =>
			db
				.selectFrom("audienceCategories")
				.selectAll()
				.orderBy("title")
				.execute(),
		getByKey: (key: string) =>
			db
				.selectFrom("audienceCategories")
				.selectAll()
				.where("key", "=", key)
				.executeTakeFirst(),
	};
}

export type AudienceCategoriesRepository = ReturnType<
	typeof createAudienceCategoriesRepository
>;
