import type { Conn } from "#db/types.ts";

export interface Commandment {
	id: number;
	number: number;
	text: string;
}

export function createCommandmentsRepository(db: Conn) {
	return {
		async findAll() {
			return db
				.selectFrom("commandments")
				.select(["id", "number", "text"])
				.orderBy("number")
				.execute();
		},
		async findByCommandmentNumber(number: number) {
			return db
				.selectFrom("commandments")
				.select(["id", "number", "text"])
				.where("number", "=", number)
				.executeTakeFirst();
		},
	};
}

export type CommandmentsRepository = ReturnType<
	typeof createCommandmentsRepository
>;
