import type { Conn } from "#db/types.ts";

export function createSocialTeachingThemesRepository(db: Conn) {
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

export type SocialTeachingThemesRepository = ReturnType<
	typeof createSocialTeachingThemesRepository
>;
