import type { Conn } from "#db/types.ts";

export interface CatholicSocialTeachingTheme {
	id: number;
	title: string;
	order: number;
}

export function createCatholicSocialTeachingThemesRepository(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("catholicSocialTeachingThemes")
				.select(["id", "title", "order"])
				.orderBy("order")
				.execute();
		},
		getById(id: number) {
			return db
				.selectFrom("catholicSocialTeachingThemes")
				.selectAll()
				.where("id", "=", id)
				.executeTakeFirst();
		},
	};
}

export type CatholicSocialTeachingThemesRepository = ReturnType<
	typeof createCatholicSocialTeachingThemesRepository
>;
