import type { Conn } from "#db/types.ts";

export function createGospelSayingsRepository(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("orderOfPenanceGospelSayings")
				.selectAll()
				.orderBy("number")
				.execute();
		},
		async getByNumber(number: number) {
			return db
				.selectFrom("orderOfPenanceGospelSayings")
				.selectAll()
				.where("number", "=", number)
				.executeTakeFirst();
		},
	};
}
export type GospelSayingsRepository = ReturnType<
	typeof createGospelSayingsRepository
>;
