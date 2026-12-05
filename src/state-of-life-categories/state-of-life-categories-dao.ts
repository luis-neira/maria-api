import type { Conn } from "#db/types.ts";

export function createStateOfLifeCategoriesDao(db: Conn) {
	return {
		list: () =>
			db
				.selectFrom("stateOfLifeCategories")
				.selectAll()
				.orderBy("title")
				.execute(),
		getByKey: (key: string) =>
			db
				.selectFrom("stateOfLifeCategories")
				.selectAll()
				.where("key", "=", key)
				.executeTakeFirst(),
	};
}

export type StateOfLifeCategoriesDao = ReturnType<
	typeof createStateOfLifeCategoriesDao
>;
