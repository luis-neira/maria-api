import { jsonArrayFrom } from "kysely/helpers/postgres";

import type { Conn } from "#db/types.ts";

export function createSocialTeachingThemeQuestionsRepository(db: Conn) {
	return {
		async findByThemeId(id: number) {
			const theme = await db
				.selectFrom("socialTeachingThemes")
				.select((eb) =>
					jsonArrayFrom(
						eb
							.selectFrom("socialTeachingThemeQuestions")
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

export type SocialTeachingThemeQuestionsRepository = ReturnType<
	typeof createSocialTeachingThemeQuestionsRepository
>;
