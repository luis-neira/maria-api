import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";
import type { CommandmentQuestionsDao as CommandmentQuestionsDaoContract } from "./commandment-questions-service.ts";

export function createCommandmentQuestionsDao(db: Conn) {
	return {
		async findByCommandmentNumber(number: number) {
			const commandment = await db
				.selectFrom("commandments")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("commandmentQuestions")
							.select(["id", "commandmentNumber", "displayOrder", "text"])
							.whereRef("commandmentNumber", "=", "commandments.number")
							.orderBy("displayOrder"),
					).as("questions"),
				)
				.where("number", "=", number)
				.executeTakeFirst();

			return commandment?.questions;
		},
	} satisfies CommandmentQuestionsDaoContract;
}

export type CommandmentQuestionsDao = ReturnType<
	typeof createCommandmentQuestionsDao
>;
