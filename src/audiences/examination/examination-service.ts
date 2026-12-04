import { AppError } from "../../errors.ts";
import type { ExaminationRepository } from "./examination-repository.ts";

export function createExaminationService(repository: ExaminationRepository) {
	return {
		async getByAudienceKey(key: string) {
			const examination = await repository.getByAudienceKey(key);

			if (!examination) {
				throw new AppError(
					"NOT_FOUND",
					`Audience examination ${key} not found.`,
				);
			}

			const audience = `/api/audiences/${encodeURIComponent(examination.audienceKey)}`;

			const self = `${audience}/examination`;

			return {
				...examination,
				links: [
					{ rel: "self", href: self, action: "GET" as const },
					{ rel: "audience", href: audience, action: "GET" as const },
					{
						rel: "responsibilities",
						href: `${self}/responsibilities`,
						action: "GET" as const,
					},
				],
			};
		},
	};
}

export type ExaminationService = ReturnType<typeof createExaminationService>;
