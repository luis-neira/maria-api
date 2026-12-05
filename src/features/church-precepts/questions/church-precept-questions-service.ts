import { AppError } from "#shared/errors.ts";
import type { ChurchPreceptQuestionsDao } from "./church-precept-questions-dao.ts";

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
