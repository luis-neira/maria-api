import type { Conn } from "#db/types.ts";

export function createAudienceCategoriesDao(db: Conn) {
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

export type AudienceCategoriesDao = ReturnType<
	typeof createAudienceCategoriesDao
>;
