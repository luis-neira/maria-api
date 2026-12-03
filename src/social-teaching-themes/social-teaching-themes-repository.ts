import type { Conn } from "#db/types.ts";

export interface SocialTeachingTheme {
	id: number;
	title: string;
	order: number;
}

export function createSocialTeachingThemesRepository(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("socialTeachingThemes")
				.select(["id", "title", "order"])
				.orderBy("order")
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
