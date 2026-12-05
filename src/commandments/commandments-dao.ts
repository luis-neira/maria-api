import type { Conn } from "#db/types.ts";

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
	};
}

export type CommandmentsDao = ReturnType<typeof createCommandmentsDao>;
