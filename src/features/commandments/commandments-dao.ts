import type { Conn } from "#db/types.ts";
import type { CommandmentsDao as CommandmentsDaoContract } from "./commandments-service.ts";

export function createCommandmentsDao(db: Conn) {
	return {
		async findAll() {
			return db
				.selectFrom("commandments")
				.select(["number", "text"])
				.orderBy("number")
				.execute();
		},
		async findByCommandmentNumber(number: number) {
			return db
				.selectFrom("commandments")
				.select(["number", "text"])
				.where("number", "=", number)
				.executeTakeFirst();
		},
	} satisfies CommandmentsDaoContract;
}

export type CommandmentsDao = ReturnType<typeof createCommandmentsDao>;
