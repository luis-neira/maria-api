import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createGospelSayingQuestionsRepository(db: Conn) {
	return {
		async findBySayingNumber(number: number) {
			if (number > 2147483647) {
				return undefined;
			}

			const saying = await db
				.selectFrom("orderOfPenanceGospelSayings")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("orderOfPenanceGospelSayingQuestions")
							.select([
								"id",
								"orderOfPenanceGospelSayingId",
								"questionPosition",
								"text",
							])
							.whereRef(
								"orderOfPenanceGospelSayingId",
								"=",
								"orderOfPenanceGospelSayings.id",
							)
							.orderBy("questionPosition"),
					).as("questions"),
				)
				.where("number", "=", number)
				.executeTakeFirst();
			return saying?.questions;
		},
	};
}
export type GospelSayingQuestionsRepository = ReturnType<
	typeof createGospelSayingQuestionsRepository
>;
