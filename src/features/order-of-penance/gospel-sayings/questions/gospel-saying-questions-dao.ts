import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";
import type { GospelSayingQuestionsDao as GospelSayingQuestionsDaoContract } from "./gospel-saying-questions-service.ts";

export function createGospelSayingQuestionsDao(db: Conn) {
	return {
		async findByGospelSayingId(id: number) {
			const saying = await db
				.selectFrom("orderOfPenanceGospelSayings")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("orderOfPenanceQuestions")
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
	} satisfies GospelSayingQuestionsDaoContract;
}

export type GospelSayingQuestionsDao = ReturnType<
	typeof createGospelSayingQuestionsDao
>;
