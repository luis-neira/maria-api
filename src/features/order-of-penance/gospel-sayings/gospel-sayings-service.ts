import { AppError } from "#shared/errors.ts";

type GospelSaying = {
	id: number;
	displayOrder: number;
	text: string;
	citation: string;
};

export interface GospelSayingsDao {
	list(): Promise<GospelSaying[]>;
	getById(id: number): Promise<GospelSaying | undefined>;
}

export function createGospelSayingsService(dao: GospelSayingsDao) {
	return {
		async list() {
			return dao.list();
		},
		async getById(id: number) {
			const saying = await dao.getById(id);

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
