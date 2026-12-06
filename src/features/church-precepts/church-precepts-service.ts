import { AppError } from "#shared/errors.ts";

type ChurchPrecept = {
	id: number;
	displayOrder: number;
	text: string;
};

export interface ChurchPreceptsDao {
	findAll(): Promise<ChurchPrecept[]>;
	findById(id: number): Promise<ChurchPrecept | undefined>;
}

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
