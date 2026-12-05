import type { Conn } from "#db/types.ts";

export function createSocialTeachingThemesDao(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("socialTeachingThemes")
				.select(["id", "title", "displayOrder"])
				.orderBy("displayOrder")
				.execute();
		},
		getById(id: number) {
			return db
				.selectFrom("socialTeachingThemes")
				.selectAll()
				.where("id", "=", id)
				.executeTakeFirst();
		},
	};
}

export type SocialTeachingThemesDao = ReturnType<
	typeof createSocialTeachingThemesDao
>;
