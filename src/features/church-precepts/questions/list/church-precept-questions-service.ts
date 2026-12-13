import { AppError } from "#shared/errors.ts";
import type { ChurchPreceptQuestion } from "./church-precept-question.ts";

export interface ChurchPreceptQuestionsDao {
	findByChurchPreceptId(
		id: number,
	): Promise<ChurchPreceptQuestion[] | undefined>;
}

export function createChurchPreceptQuestionsService(
	dao: ChurchPreceptQuestionsDao,
) {
	return {
		async listByChurchPreceptId(id: number) {
			const questions = await dao.findByChurchPreceptId(id);

			if (questions === undefined) {
				throw new AppError("NOT_FOUND", `Church Precept ${id} not found.`);
			}

			return questions;
		},
	};
}

export type ChurchPreceptQuestionsService = ReturnType<
	typeof createChurchPreceptQuestionsService
>;
