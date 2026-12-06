import { Type } from "typebox";

import { PositiveInt32 } from "#shared/schemas.ts";

export const SocialTeachingTheme = Type.Object({
	id: PositiveInt32,
	title: Type.String(),
	displayOrder: Type.Integer(),
});

export type SocialTeachingTheme = Type.Static<typeof SocialTeachingTheme>;
