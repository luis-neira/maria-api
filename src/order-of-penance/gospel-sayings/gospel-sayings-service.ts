import { AppError } from "../../errors.ts";
import type { GospelSayingsDao } from "./gospel-sayings-dao.ts";

export function createGospelSayingsService(repository: GospelSayingsDao) {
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
