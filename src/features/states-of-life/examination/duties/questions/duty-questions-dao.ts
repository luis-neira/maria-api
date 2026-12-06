import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";
import type { DutyQuestionsDao as DutyQuestionsDaoContract } from "./duty-questions-service.ts";

export function createDutyQuestionsDao(db: Conn) {
	return {
		async listByStateOfLifeKeyAndDutyId(key: string, id: number) {
			const duty = await db
				.selectFrom("stateOfLifeExaminationDuties")
				.innerJoin(
					"stateOfLifeExaminations",
					"stateOfLifeExaminations.id",
					"stateOfLifeExaminationDuties.stateOfLifeExaminationId",
				)
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("stateOfLifeExaminationQuestions")
							.selectAll()
							.whereRef(
								"stateOfLifeExaminationDutyId",
								"=",
								"stateOfLifeExaminationDuties.id",
							)
							.orderBy("displayOrder"),
					).as("questions"),
				)
				.where("stateOfLifeExaminations.stateOfLifeKey", "=", key)
				.where("stateOfLifeExaminationDuties.id", "=", id)
				.executeTakeFirst();

			return duty?.questions;
		},
	} satisfies DutyQuestionsDaoContract;
}

export type DutyQuestionsDao = ReturnType<typeof createDutyQuestionsDao>;
