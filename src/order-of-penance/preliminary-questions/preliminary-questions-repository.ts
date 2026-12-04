import type { Conn } from "#db/types.ts";

export function createPreliminaryQuestionsRepository(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("orderOfPenancePreliminaryQuestions")
				.select(["id", "displayOrder", "text"])
				.orderBy("displayOrder")
				.execute();
		},
	};
}

export type PreliminaryQuestionsRepository = ReturnType<
	typeof createPreliminaryQuestionsRepository
>;
