import type { Conn } from "#db/types.ts";

export interface ChurchPrecept {
	id: number;
	number: number;
	text: string;
}

export function createChurchPreceptsRepository(
	db: Conn,
) {
	return {
		async findAll() {
			return db
				.selectFrom("churchPrecepts")
				.selectAll()
				.orderBy("number")
				.execute();
		},
		async findByChurchPreceptNumber(number: number) {
			return db
				.selectFrom("churchPrecepts")
				.selectAll()
				.where("number", "=", number)
				.executeTakeFirst();
		},
	};
}

export type ChurchPreceptsRepository = ReturnType<
	typeof createChurchPreceptsRepository
>;
