import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createDutyQuestionsRepository(db: Conn) {
	return {
		async listByAudienceKeyAndDutyId(key: string, id: number) {
			const duty = await db
				.selectFrom("audienceExaminationDuties")
				.innerJoin(
					"audienceExaminations",
					"audienceExaminations.id",
					"audienceExaminationDuties.audienceExaminationId",
				)
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("audienceExaminationQuestions")
							.selectAll()
							.whereRef(
								"audienceExaminationDutyId",
								"=",
								"audienceExaminationDuties.id",
							)
							.orderBy("displayOrder"),
					).as("questions"),
				)
				.where("audienceExaminations.audienceKey", "=", key)
				.where("audienceExaminationDuties.id", "=", id)
				.executeTakeFirst();

			return duty?.questions;
		},
	};
}

export type DutyQuestionsRepository = ReturnType<
	typeof createDutyQuestionsRepository
>;
