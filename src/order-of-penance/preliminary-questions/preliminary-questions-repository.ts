import type { Conn } from "#db/types.ts";

export function createPreliminaryQuestionsRepository(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("orderOfPenancePreliminaryQuestions")
				.select(["id", "questionPosition", "text"])
				.orderBy("questionPosition")
				.execute();
		},
	};
}

export type PreliminaryQuestionsRepository = ReturnType<
	typeof createPreliminaryQuestionsRepository
>;
