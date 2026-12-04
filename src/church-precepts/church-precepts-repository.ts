import type { Conn } from "#db/types.ts";

export function createChurchPreceptsRepository(db: Conn) {
	return {
		async findAll() {
			return db
				.selectFrom("churchPrecepts")
				.selectAll()
				.orderBy("displayOrder")
				.execute();
		},
		async findById(id: number) {
			return db
				.selectFrom("churchPrecepts")
				.selectAll()
				.where("id", "=", id)
				.executeTakeFirst();
		},
	};
}

export type ChurchPreceptsRepository = ReturnType<
	typeof createChurchPreceptsRepository
>;
