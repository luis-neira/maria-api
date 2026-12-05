import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";
import type { ChurchPreceptQuestionsDao as ChurchPreceptQuestionsDaoContract } from "./church-precept-questions-service.ts";

export function createChurchPreceptQuestionsDao(db: Conn) {
	return {
		async findByChurchPreceptId(id: number) {
			const precept = await db
				.selectFrom("churchPrecepts")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("churchPreceptQuestions")
							.select(["id", "churchPreceptId", "displayOrder", "text"])
							.whereRef("churchPreceptId", "=", "churchPrecepts.id")
							.orderBy("displayOrder"),
					).as("questions"),
				)
				.where("id", "=", id)
				.executeTakeFirst();

			return precept?.questions;
		},
	} satisfies ChurchPreceptQuestionsDaoContract;
}

export type ChurchPreceptQuestionsDao = ReturnType<
	typeof createChurchPreceptQuestionsDao
>;
