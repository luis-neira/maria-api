import type { OopPrepQuestionsDao } from "./oop-prep-questions-dao.ts";

export function createOopPrepQuestionsService(dao: OopPrepQuestionsDao) {
	return { list: () => dao.list() };
}

export type OopPrepQuestionsService = ReturnType<
	typeof createOopPrepQuestionsService
>;
