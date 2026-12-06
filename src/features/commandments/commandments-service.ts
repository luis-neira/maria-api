import { AppError } from "#shared/errors.ts";

type Commandment = {
	number: number;
	text: string;
};

export interface CommandmentsDao {
	findAll(): Promise<Commandment[]>;
	findByCommandmentNumber(number: number): Promise<Commandment | undefined>;
}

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
