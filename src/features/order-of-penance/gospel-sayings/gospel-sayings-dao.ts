import type { Conn } from "#db/types.ts";
import type { GospelSayingsDao as GospelSayingsDaoContract } from "./gospel-sayings-service.ts";

export function createGospelSayingsDao(db: Conn) {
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
	} satisfies GospelSayingsDaoContract;
}

export type GospelSayingsDao = ReturnType<typeof createGospelSayingsDao>;
