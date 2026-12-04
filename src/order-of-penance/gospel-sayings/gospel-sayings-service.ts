import { AppError } from "../../errors.ts";
import type { GospelSayingsRepository } from "./gospel-sayings-repository.ts";

function withLinks(saying: {
	id: number;
	displayOrder: number;
	text: string;
	citation: string;
}) {
	const href = `/api/order-of-penance/gospel-sayings/${saying.id}`;
	return {
		...saying,
		links: [
			{ rel: "self" as const, href, action: "GET" as const },
			{
				rel: "questions" as const,
				href: `/api/order-of-penance/gospel-sayings/${saying.id}/questions`,
				action: "GET" as const,
			},
		],
	};
}

export function createGospelSayingsService(
	repository: GospelSayingsRepository,
) {
	return {
		async list() {
			return (await repository.list()).map(withLinks);
		},
		async getById(id: number) {
			const saying = await repository.getById(id);

			if (!saying) {
				throw new AppError("NOT_FOUND", `Gospel saying ${id} not found.`);
			}

			return withLinks(saying);
		},
	};
}
export type GospelSayingsService = ReturnType<
	typeof createGospelSayingsService
>;
