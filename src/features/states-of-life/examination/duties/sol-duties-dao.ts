import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";
import type { SolDutiesDao as SolDutiesDaoContract } from "./sol-duties-service.ts";

export function createSolDutiesDao(db: Conn) {
	return {
		getByStateOfLifeKeyAndId(key: string, id: number) {
			return db
				.selectFrom("stateOfLifeExaminationDuties")
				.innerJoin(
					"stateOfLifeExaminations",
					"stateOfLifeExaminations.id",
					"stateOfLifeExaminationDuties.stateOfLifeExaminationId",
				)
				.selectAll("stateOfLifeExaminationDuties")
				.where("stateOfLifeExaminations.stateOfLifeKey", "=", key)
				.where("stateOfLifeExaminationDuties.id", "=", id)
				.executeTakeFirst();
		},
		async listByStateOfLifeKey(key: string) {
			const examination = await db
				.selectFrom("stateOfLifeExaminations")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("stateOfLifeExaminationDuties")
							.selectAll()
							.whereRef(
								"stateOfLifeExaminationId",
								"=",
								"stateOfLifeExaminations.id",
							)
							.orderBy("displayOrder"),
					).as("duties"),
				)
				.where("stateOfLifeKey", "=", key)
				.executeTakeFirst();

			return examination?.duties;
		},
	} satisfies SolDutiesDaoContract;
}

export type SolDutiesDao = ReturnType<typeof createSolDutiesDao>;
