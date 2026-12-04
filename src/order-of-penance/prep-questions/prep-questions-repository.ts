import type { Conn } from "#db/types.ts";

export function createPrepQuestionsRepository(db: Conn) {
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

export type PrepQuestionsRepository = ReturnType<
	typeof createPrepQuestionsRepository
>;
