import { jsonArrayFrom } from "kysely/helpers/postgres";
import type { Conn } from "#db/types.ts";

export interface CatholicSocialTeachingThemeQuestion {
	id: number;
	questionPosition: number;
	text: string;
	themeId: number;
}

export function createCatholicSocialTeachingThemeQuestionsRepository(db: Conn) {
	return {
		async findByThemeId(id: number) {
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

			return theme?.questions;
		},
	};
}

export type CatholicSocialTeachingThemeQuestionsRepository = ReturnType<
	typeof createCatholicSocialTeachingThemeQuestionsRepository
>;
