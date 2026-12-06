import type { Conn } from "#db/types.ts";
import type { StatesOfLifeDao as StatesOfLifeDaoContract } from "./states-of-life-service.ts";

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
	} satisfies StatesOfLifeDaoContract;
}

export type StatesOfLifeDao = ReturnType<typeof createStatesOfLifeDao>;
