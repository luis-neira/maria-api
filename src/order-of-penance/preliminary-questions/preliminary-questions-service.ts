import type { PreliminaryQuestionsRepository } from "./preliminary-questions-repository.ts";

export function createPreliminaryQuestionsService(
	repository: PreliminaryQuestionsRepository,
) {
	return { list: () => repository.list() };
}

export type PreliminaryQuestionsService = ReturnType<
	typeof createPreliminaryQuestionsService
>;
