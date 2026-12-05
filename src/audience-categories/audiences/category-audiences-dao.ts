import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createCategoryAudiencesDao(db: Conn) {
	return {
		async listByCategoryKey(key: string) {
			const query = db
				.selectFrom("audienceCategories")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("audiences")
							.select(["key", "audienceCategoryKey", "title"])
							.whereRef("audienceCategoryKey", "=", "audienceCategories.key")
							.orderBy("title"),
					).as("audiences"),
				)
				.where("key", "=", key);

			const category = await query.executeTakeFirst();

			return category?.audiences;
		},
	};
}

export type CategoryAudiencesDao = ReturnType<
	typeof createCategoryAudiencesDao
>;
