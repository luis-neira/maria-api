import { AppError } from "../../../errors.ts";
import type { DutiesRepository } from "./duties-repository.ts";

function withLinks(
	key: string,
	duty: {
		id: number;
		audienceExaminationId: number;
		displayOrder: number;
		title: string;
	},
) {
	const examination = `/api/audiences/${encodeURIComponent(key)}/examination`;

	const self = `${examination}/duties/${duty.id}`;

	return {
		...duty,
		links: [
			{ rel: "self", href: self, action: "GET" as const },
			{ rel: "examination", href: examination, action: "GET" as const },
			{ rel: "questions", href: `${self}/questions`, action: "GET" as const },
		],
	};
}

export function createDutiesService(repository: DutiesRepository) {
	return {
		async getByAudienceKeyAndId(key: string, id: number) {
			const duty = await repository.getByAudienceKeyAndId(key, id);

			if (!duty) {
				throw new AppError("NOT_FOUND", `Duty ${id} not found.`);
			}

			return withLinks(key, duty);
		},
		async listByAudienceKey(key: string) {
			const duties = await repository.listByAudienceKey(key);

			if (!duties) {
				throw new AppError(
					"NOT_FOUND",
					`Audience examination ${key} not found.`,
				);
			}

			return duties.map((duty) => withLinks(key, duty));
		},
	};
}

export type DutiesService = ReturnType<typeof createDutiesService>;
