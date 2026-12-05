import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createSocialTeachingThemeQuestionsDao(db: Conn) {
	return {
		async findByThemeId(id: number) {
			const theme = await db
				.selectFrom("socialTeachingThemes")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("socialTeachingQuestions")
							.select(["id", "socialTeachingThemeId", "displayOrder", "text"])
							.whereRef("socialTeachingThemeId", "=", "socialTeachingThemes.id")
							.orderBy("displayOrder"),
					).as("questions"),
				)
				.where("id", "=", id)
				.executeTakeFirst();

			return theme?.questions;
		},
	};
}

export type SocialTeachingThemeQuestionsDao = ReturnType<
	typeof createSocialTeachingThemeQuestionsDao
>;
