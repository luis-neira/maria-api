import { AppError } from "../errors.ts";
import type { AudienceCategoriesRepository } from "./audience-categories-repository.ts";

function withLinks(category: { key: string; title: string }) {
	const path = `/api/audience-categories/${encodeURIComponent(category.key)}`;

	return {
		...category,
		links: [
			{ rel: "self" as const, href: path, action: "GET" as const },
			{
				rel: "audiences" as const,
				href: `${path}/audiences`,
				action: "GET" as const,
			},
		],
	};
}

export function createAudienceCategoriesService(
	repository: AudienceCategoriesRepository,
) {
	return {
		async list() {
			return (await repository.list()).map(withLinks);
		},
		async getByKey(key: string) {
			const category = await repository.getByKey(key);

			if (!category) {
				throw new AppError("NOT_FOUND", `Audience category ${key} not found.`);
			}

			return withLinks(category);
		},
	};
}

export type AudienceCategoriesService = ReturnType<
	typeof createAudienceCategoriesService
>;
