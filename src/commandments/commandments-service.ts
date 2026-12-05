import { AppError } from "#shared/errors.ts";
import type { CommandmentsDao } from "./commandments-dao.ts";

export function createCommandmentsService(dao: CommandmentsDao) {
	return {
		list() {
			return dao.findAll();
		},
		async getByNumber(number: number) {
			const commandment = await dao.findByCommandmentNumber(number);
			if (!commandment) {
				throw new AppError("NOT_FOUND", `Commandment ${number} not found.`);
			}
			return commandment;
		},
	};
}

export type CommandmentsService = ReturnType<typeof createCommandmentsService>;
