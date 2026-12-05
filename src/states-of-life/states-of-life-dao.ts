import type { Conn } from "#db/types.ts";

export function statesOfLifeQuery(db: Conn) {
	return db
		.selectFrom("statesOfLife")
		.select([
			"statesOfLife.key",
			"statesOfLife.stateOfLifeCategoryKey",
			"statesOfLife.title",
		]);
}

export function createStatesOfLifeDao(db: Conn) {
	return {
		list: () => statesOfLifeQuery(db).orderBy("statesOfLife.title").execute(),
		getByKey: (key: string) =>
			statesOfLifeQuery(db)
				.where("statesOfLife.key", "=", key)
				.executeTakeFirst(),
	};
}

export type StatesOfLifeDao = ReturnType<typeof createStatesOfLifeDao>;
