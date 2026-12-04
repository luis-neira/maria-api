import { AppError } from "../../../../errors.ts";
import type { ResponsibilityQuestionsRepository } from "./questions-repository.ts";

export function createResponsibilityQuestionsService(
	repository: ResponsibilityQuestionsRepository,
) {
	return {
		async listByAudienceKeyAndResponsibilityId(key: string, id: number) {
			const questions = await repository.listByAudienceKeyAndResponsibilityId(
				key,
				id,
			);

			if (!questions) {
				throw new AppError("NOT_FOUND", `Responsibility ${id} not found.`);
			}

			const href = `/api/audiences/${encodeURIComponent(key)}/examination/responsibilities/${id}`;

			return questions.map((question) => ({
				...question,
				links: [{ rel: "responsibility", href, action: "GET" as const }],
			}));
		},
	};
}

export type ResponsibilityQuestionsService = ReturnType<
	typeof createResponsibilityQuestionsService
>;
