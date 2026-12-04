import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createCommandmentQuestionsRepository(db: Conn) {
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
	};
}

export type CommandmentQuestionsRepository = ReturnType<
	typeof createCommandmentQuestionsRepository
>;
