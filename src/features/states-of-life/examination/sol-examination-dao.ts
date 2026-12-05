import type { Conn } from "#db/types.ts";
import type { SolExaminationDao as SolExaminationDaoContract } from "./sol-examination-service.ts";

export function createSolExaminationDao(db: Conn) {
	return {
		getByStateOfLifeKey: (key: string) =>
			db
				.selectFrom("stateOfLifeExaminations")
				.select(["id", "stateOfLifeKey", "title"])
				.where("stateOfLifeKey", "=", key)
				.executeTakeFirst(),
	} satisfies SolExaminationDaoContract;
}

export type SolExaminationDao = ReturnType<typeof createSolExaminationDao>;
