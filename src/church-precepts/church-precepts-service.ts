import { AppError } from "#shared/errors.ts";
import type { ChurchPreceptsDao } from "./church-precepts-dao.ts";

export function createChurchPreceptsService(dao: ChurchPreceptsDao) {
	return {
		list() {
			return dao.findAll();
		},
		async getById(id: number) {
			const churchPrecept = await dao.findById(id);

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
