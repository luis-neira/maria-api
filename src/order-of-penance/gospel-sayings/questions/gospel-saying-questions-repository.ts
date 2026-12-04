import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createGospelSayingQuestionsRepository(db: Conn) {
	return {
		async findByGospelSayingId(id: number) {
			const saying = await db
				.selectFrom("orderOfPenanceGospelSayings")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("orderOfPenanceGospelSayingQuestions")
							.select([
								"id",
								"orderOfPenanceGospelSayingId",
								"displayOrder",
								"text",
							])
							.whereRef(
								"orderOfPenanceGospelSayingId",
								"=",
								"orderOfPenanceGospelSayings.id",
							)
							.orderBy("displayOrder"),
					).as("questions"),
				)
				.where("id", "=", id)
				.executeTakeFirst();
			return saying?.questions;
		},
	};
}
export type GospelSayingQuestionsRepository = ReturnType<
	typeof createGospelSayingQuestionsRepository
>;
