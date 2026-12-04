import { AppError } from "../../../../errors.ts";
import type { DutyQuestionsRepository } from "./questions-repository.ts";

export function createDutyQuestionsService(
	repository: DutyQuestionsRepository,
) {
	return {
		async listByAudienceKeyAndDutyId(key: string, id: number) {
			const questions = await repository.listByAudienceKeyAndDutyId(key, id);

			if (!questions) {
				throw new AppError("NOT_FOUND", `Duty ${id} not found.`);
			}

			const href = `/api/audiences/${encodeURIComponent(key)}/examination/duties/${id}`;

			return questions.map((question) => ({
				...question,
				links: [{ rel: "duty", href, action: "GET" as const }],
			}));
		},
	};
}

export type DutyQuestionsService = ReturnType<
	typeof createDutyQuestionsService
>;
