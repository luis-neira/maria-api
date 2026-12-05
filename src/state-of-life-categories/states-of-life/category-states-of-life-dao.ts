import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createCategoryStatesOfLifeDao(db: Conn) {
	return {
		async listByCategoryKey(key: string) {
			const query = db
				.selectFrom("stateOfLifeCategories")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("statesOfLife")
							.select(["key", "stateOfLifeCategoryKey", "title"])
							.whereRef(
								"stateOfLifeCategoryKey",
								"=",
								"stateOfLifeCategories.key",
							)
							.orderBy("title"),
					).as("statesOfLife"),
				)
				.where("key", "=", key);

			const category = await query.executeTakeFirst();

			return category?.statesOfLife;
		},
	};
}

export type CategoryStatesOfLifeDao = ReturnType<
	typeof createCategoryStatesOfLifeDao
>;
