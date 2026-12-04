import { Type } from "typebox";

import { SocialTeachingTheme } from "../social-teaching-themes-schemas.ts";

export const SocialTeachingThemeQuestion = Type.Object({
	id: Type.Integer(),
	socialTeachingThemeId: Type.Index(SocialTeachingTheme, ["id"]),
	questionPosition: Type.Integer(),
	text: Type.String(),
});

export type SocialTeachingThemeQuestion = Type.Static<
	typeof SocialTeachingThemeQuestion
>;
