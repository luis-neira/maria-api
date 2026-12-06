import type { Conn } from "#db/types.ts";
import type { SocialTeachingThemesDao as SocialTeachingThemesDaoContract } from "./social-teaching-themes-service.ts";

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
	} satisfies SocialTeachingThemesDaoContract;
}

export type SocialTeachingThemesDao = ReturnType<
	typeof createSocialTeachingThemesDao
>;
