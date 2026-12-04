import { AppError } from "../../errors.ts";
import type { GospelSayingsRepository } from "./gospel-sayings-repository.ts";

export function createGospelSayingsService(
	repository: GospelSayingsRepository,
) {
	return {
		async list() {
			return repository.list();
		},
		async getById(id: number) {
			const saying = await repository.getById(id);

			if (!saying) {
				throw new AppError("NOT_FOUND", `Gospel saying ${id} not found.`);
			}

			return saying;
		},
	};
}
export type GospelSayingsService = ReturnType<
	typeof createGospelSayingsService
>;
