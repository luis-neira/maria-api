import type { Conn } from "#db/types.ts";

export function createOopPrepQuestionsDao(db: Conn) {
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

export type OopPrepQuestionsDao = ReturnType<typeof createOopPrepQuestionsDao>;
