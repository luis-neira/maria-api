import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createResponsibilityQuestionsRepository(db: Conn) {
	return {
		async listByAudienceKeyAndResponsibilityId(key: string, id: number) {
			const responsibility = await db
				.selectFrom("audienceExaminationResponsibilities")
				.innerJoin(
					"audienceExaminations",
					"audienceExaminations.id",
					"audienceExaminationResponsibilities.audienceExaminationId",
				)
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("audienceExaminationResponsibilityQuestions")
							.selectAll()
							.whereRef(
								"audienceExaminationResponsibilityId",
								"=",
								"audienceExaminationResponsibilities.id",
							)
							.orderBy("questionPosition"),
					).as("questions"),
				)
				.where("audienceExaminations.audienceKey", "=", key)
				.where("audienceExaminationResponsibilities.id", "=", id)
				.executeTakeFirst();

			return responsibility?.questions;
		},
	};
}

export type ResponsibilityQuestionsRepository = ReturnType<
	typeof createResponsibilityQuestionsRepository
>;
