import { jsonArrayFrom } from "kysely/helpers/postgres";
import type { Conn } from "#db/types.ts";

export interface CommandmentQuestion {
	id: number;
	commandmentId: number;
	questionPosition: number;
	text: string;
}

export function createCommandmentQuestionsRepository(
	db: Conn,
) {
	return {
		async findByCommandmentNumber(number: number) {
			const commandment = await db
				.selectFrom("commandments")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("commandmentQuestions")
							.select(["id", "commandmentId", "questionPosition", "text"])
							.whereRef("commandmentId", "=", "commandments.id")
							.orderBy("questionPosition"),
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
