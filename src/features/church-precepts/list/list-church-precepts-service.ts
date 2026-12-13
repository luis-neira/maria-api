import type { ChurchPrecept } from "../church-precept.ts";

export interface ListChurchPreceptsDao {
	findAll(): Promise<ChurchPrecept[]>;
}

export function createListChurchPreceptsService(dao: ListChurchPreceptsDao) {
	return {
		list() {
			return dao.findAll();
		},
	};
}

export type ListChurchPreceptsService = ReturnType<
	typeof createListChurchPreceptsService
>;
