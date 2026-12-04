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
							.select(["id", "churchPreceptNumber", "displayOrder", "text"])
							.whereRef("churchPreceptNumber", "=", "churchPrecepts.number")
							.orderBy("displayOrder"),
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
