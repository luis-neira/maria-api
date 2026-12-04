import { AppError } from "../errors.ts";
import type { ChurchPreceptsRepository } from "./church-precepts-repository.ts";

export function createChurchPreceptsService(
	repository: ChurchPreceptsRepository,
) {
	return {
		list() {
			return repository.findAll();
		},
		async getById(id: number) {
			const churchPrecept = await repository.findById(id);

			if (!churchPrecept) {
				throw new AppError("NOT_FOUND", `Church Precept ${id} not found.`);
			}

			return churchPrecept;
		},
	};
}

export type ChurchPreceptsService = ReturnType<
	typeof createChurchPreceptsService
>;
