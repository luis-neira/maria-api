import type { Conn } from "#db/types.ts";

export function createGospelSayingsRepository(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("orderOfPenanceGospelSayings")
				.selectAll()
				.orderBy("displayOrder")
				.execute();
		},
		async getById(id: number) {
			return db
				.selectFrom("orderOfPenanceGospelSayings")
				.selectAll()
				.where("id", "=", id)
				.executeTakeFirst();
		},
	};
}
export type GospelSayingsRepository = ReturnType<
	typeof createGospelSayingsRepository
>;
