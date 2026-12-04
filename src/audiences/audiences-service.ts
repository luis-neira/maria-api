import { AppError } from "../errors.ts";
import type { AudiencesRepository } from "./audiences-repository.ts";

export function createAudiencesService(repository: AudiencesRepository) {
	return {
		async list() {
			return repository.list();
		},
		async getByKey(key: string) {
			const audience = await repository.getByKey(key);

			if (!audience) {
				throw new AppError("NOT_FOUND", `Audience ${key} not found.`);
			}

			return audience;
		},
	};
}

export type AudiencesService = ReturnType<typeof createAudiencesService>;
