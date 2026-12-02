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
				.selectFrom("socialTeachingThemes")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("socialTeachingThemeQuestions")
							.select([
								"id",
								"socialTeachingThemeId as themeId",
								"questionPosition",
								"text",
							])
							.whereRef("socialTeachingThemeId", "=", "socialTeachingThemes.id")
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
