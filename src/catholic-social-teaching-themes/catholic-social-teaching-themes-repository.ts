import { jsonArrayFrom } from "kysely/helpers/postgres";
import type { Conn } from "#db/types.ts";
import { AppError } from "../errors.ts";

export interface CatholicSocialTeachingTheme {
	id: number;
	title: string;
	order: number;
}

export function createCatholicSocialTeachingThemesRepository(db: Conn) {
	return {
		list() {
			return db
				.selectFrom("catholicSocialTeachingThemes")
				.select(["id", "title", "order"])
				.orderBy("order")
				.execute();
		},
		async getById(id: number) {
			const theme = await db
				.selectFrom("catholicSocialTeachingThemes")
				.selectAll()
				.where("id", "=", id)
				.executeTakeFirst();

			if (!theme) {
				throw new AppError(
					"NOT_FOUND",
					`Catholic Social Teaching theme ${id} not found.`,
				);
			}

			return theme;
		},
		async listQuestions(id: number) {
			const theme = await db
				.selectFrom("catholicSocialTeachingThemes")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("catholicSocialTeachingQuestions")
							.select(["id", "themeId", "questionPosition", "text"])
							.whereRef("themeId", "=", "catholicSocialTeachingThemes.id")
							.orderBy("questionPosition"),
					).as("questions"),
				)
				.where("id", "=", id)
				.executeTakeFirst();

			if (!theme) {
				throw new AppError(
					"NOT_FOUND",
					`Catholic Social Teaching theme ${id} not found.`,
				);
			}

			return theme.questions;
		},
	};
}

export type CatholicSocialTeachingThemesRepository = ReturnType<
	typeof createCatholicSocialTeachingThemesRepository
>;
