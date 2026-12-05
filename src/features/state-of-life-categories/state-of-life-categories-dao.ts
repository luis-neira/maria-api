import type { Conn } from "#db/types.ts";
import type { StateOfLifeCategoriesDao as StateOfLifeCategoriesDaoContract } from "./state-of-life-categories-service.ts";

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
	} satisfies StateOfLifeCategoriesDaoContract;
}

export type StateOfLifeCategoriesDao = ReturnType<
	typeof createStateOfLifeCategoriesDao
>;
