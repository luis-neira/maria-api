import { AppError } from "../../../errors.ts";
import type { ResponsibilitiesRepository } from "./responsibilities-repository.ts";

function withLinks(
	key: string,
	responsibility: {
		id: number;
		audienceExaminationId: number;
		displayOrder: number;
		title: string;
	},
) {
	const examination = `/api/audiences/${encodeURIComponent(key)}/examination`;

	const self = `${examination}/responsibilities/${responsibility.id}`;

	return {
		...responsibility,
		links: [
			{ rel: "self", href: self, action: "GET" as const },
			{ rel: "examination", href: examination, action: "GET" as const },
			{ rel: "questions", href: `${self}/questions`, action: "GET" as const },
		],
	};
}

export function createResponsibilitiesService(
	repository: ResponsibilitiesRepository,
) {
	return {
		async getByAudienceKeyAndId(key: string, id: number) {
			const responsibility = await repository.getByAudienceKeyAndId(key, id);

			if (!responsibility) {
				throw new AppError("NOT_FOUND", `Responsibility ${id} not found.`);
			}

			return withLinks(key, responsibility);
		},
		async listByAudienceKey(key: string) {
			const responsibilities = await repository.listByAudienceKey(key);

			if (!responsibilities) {
				throw new AppError(
					"NOT_FOUND",
					`Audience examination ${key} not found.`,
				);
			}

			return responsibilities.map((responsibility) =>
				withLinks(key, responsibility),
			);
		},
	};
}

export type ResponsibilitiesService = ReturnType<
	typeof createResponsibilitiesService
>;
