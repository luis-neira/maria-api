import type { PrepQuestionsRepository } from "./prep-questions-repository.ts";

export function createPrepQuestionsService(
	repository: PrepQuestionsRepository,
) {
	return { list: () => repository.list() };
}

export type PrepQuestionsService = ReturnType<
	typeof createPrepQuestionsService
>;
