import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createChurchPreceptQuestionsRepository(db: Conn) {
	return {
		async findByChurchPreceptNumber(number: number) {
			const precept = await db
				.selectFrom("churchPrecepts")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("churchPreceptQuestions")
							.select(["id", "churchPreceptNumber", "questionPosition", "text"])
							.whereRef("churchPreceptNumber", "=", "churchPrecepts.number")
							.orderBy("questionPosition"),
					).as("questions"),
				)
				.where("number", "=", number)
				.executeTakeFirst();

			return precept?.questions;
		},
	};
}

export type ChurchPreceptQuestionsRepository = ReturnType<
	typeof createChurchPreceptQuestionsRepository
>;
