import { AppError } from "../errors.ts";
import type { AudiencesRepository } from "./audiences-repository.ts";

export function audienceWithLinks({
	examinationId,
	...audience
}: {
	key: string;
	audienceCategoryKey: string;
	title: string;
	examinationId: number | null;
}) {
	const path = `/api/audiences/${encodeURIComponent(audience.key)}`;

	const links: { rel: string; href: string; action: "GET" }[] = [
		{ rel: "self", href: path, action: "GET" },
		{
			rel: "category",
			href: `/api/audience-categories/${encodeURIComponent(audience.audienceCategoryKey)}`,
			action: "GET",
		},
	];

	if (examinationId !== null) {
		links.push({
			rel: "examination",
			href: `${path}/examination`,
			action: "GET",
		});
	}

	return { ...audience, links };
}

export function createAudiencesService(repository: AudiencesRepository) {
	return {
		async list() {
			return (await repository.list()).map(audienceWithLinks);
		},
		async getByKey(key: string) {
			const audience = await repository.getByKey(key);

			if (!audience) {
				throw new AppError("NOT_FOUND", `Audience ${key} not found.`);
			}

			return audienceWithLinks(audience);
		},
	};
}

export type AudiencesService = ReturnType<typeof createAudiencesService>;
