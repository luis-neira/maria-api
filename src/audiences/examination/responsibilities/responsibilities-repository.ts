import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createResponsibilitiesRepository(db: Conn) {
	return {
		getByAudienceKeyAndId(key: string, id: number) {
			return db
				.selectFrom("audienceExaminationResponsibilities")
				.innerJoin(
					"audienceExaminations",
					"audienceExaminations.id",
					"audienceExaminationResponsibilities.audienceExaminationId",
				)
				.selectAll("audienceExaminationResponsibilities")
				.where("audienceExaminations.audienceKey", "=", key)
				.where("audienceExaminationResponsibilities.id", "=", id)
				.executeTakeFirst();
		},
		async listByAudienceKey(key: string) {
			const examination = await db
				.selectFrom("audienceExaminations")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("audienceExaminationResponsibilities")
							.selectAll()
							.whereRef("audienceExaminationId", "=", "audienceExaminations.id")
							.orderBy("displayOrder"),
					).as("responsibilities"),
				)
				.where("audienceKey", "=", key)
				.executeTakeFirst();

			return examination?.responsibilities;
		},
	};
}

export type ResponsibilitiesRepository = ReturnType<
	typeof createResponsibilitiesRepository
>;
