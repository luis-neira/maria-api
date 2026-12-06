import type { Conn } from "#db/types.ts";
import type { OopPrepQuestionsDao as OopPrepQuestionsDaoContract } from "./oop-prep-questions-service.ts";

export function createOopPrepQuestionsDao(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("orderOfPenancePrepQuestions")
				.select(["id", "displayOrder", "text"])
				.orderBy("displayOrder")
				.execute();
		},
	} satisfies OopPrepQuestionsDaoContract;
}

export type OopPrepQuestionsDao = ReturnType<typeof createOopPrepQuestionsDao>;
