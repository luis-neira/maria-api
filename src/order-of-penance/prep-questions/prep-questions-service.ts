import type { PrepQuestionsDao } from "./prep-questions-dao.ts";

export function createPrepQuestionsService(repository: PrepQuestionsDao) {
	return { list: () => repository.list() };
}

export type PrepQuestionsService = ReturnType<
	typeof createPrepQuestionsService
>;
