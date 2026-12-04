import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createDutiesRepository(db: Conn) {
	return {
		getByAudienceKeyAndId(key: string, id: number) {
			return db
				.selectFrom("audienceExaminationDuties")
				.innerJoin(
					"audienceExaminations",
					"audienceExaminations.id",
					"audienceExaminationDuties.audienceExaminationId",
				)
				.selectAll("audienceExaminationDuties")
				.where("audienceExaminations.audienceKey", "=", key)
				.where("audienceExaminationDuties.id", "=", id)
				.executeTakeFirst();
		},
		async listByAudienceKey(key: string) {
			const examination = await db
				.selectFrom("audienceExaminations")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("audienceExaminationDuties")
							.selectAll()
							.whereRef("audienceExaminationId", "=", "audienceExaminations.id")
							.orderBy("displayOrder"),
					).as("duties"),
				)
				.where("audienceKey", "=", key)
				.executeTakeFirst();

			return examination?.duties;
		},
	};
}

export type DutiesRepository = ReturnType<typeof createDutiesRepository>;
