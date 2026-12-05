import type { Conn } from "#db/types.ts";

export function createPrepQuestionsDao(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("orderOfPenancePrepQuestions")
				.select(["id", "displayOrder", "text"])
				.orderBy("displayOrder")
				.execute();
		},
	};
}

export type PrepQuestionsDao = ReturnType<typeof createPrepQuestionsDao>;
