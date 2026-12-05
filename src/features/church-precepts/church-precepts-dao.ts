import type { Conn } from "#db/types.ts";
import type { ChurchPreceptsDao as ChurchPreceptsDaoContract } from "./church-precepts-service.ts";

export function createChurchPreceptsDao(db: Conn) {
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
	} satisfies ChurchPreceptsDaoContract;
}

export type ChurchPreceptsDao = ReturnType<typeof createChurchPreceptsDao>;
