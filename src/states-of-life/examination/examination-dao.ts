import type { Conn } from "#db/types.ts";

export function createExaminationDao(db: Conn) {
	return {
		getByStateOfLifeKey: (key: string) =>
			db
				.selectFrom("stateOfLifeExaminations")
				.select(["id", "stateOfLifeKey", "title"])
				.where("stateOfLifeKey", "=", key)
				.executeTakeFirst(),
	};
}

export type ExaminationDao = ReturnType<typeof createExaminationDao>;
