import type { Conn } from "#db/types.ts";

export function createExaminationDao(db: Conn) {
	return {
		getByAudienceKey: (key: string) =>
			db
				.selectFrom("audienceExaminations")
				.select(["id", "audienceKey", "title"])
				.where("audienceKey", "=", key)
				.executeTakeFirst(),
	};
}

export type ExaminationDao = ReturnType<typeof createExaminationDao>;
