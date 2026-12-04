import { Type } from "typebox";

import { PositiveInt32 } from "../schemas.ts";

export const SocialTeachingTheme = Type.Object({
	id: PositiveInt32,
	title: Type.String(),
	order: Type.Integer(),
});

export type SocialTeachingTheme = Type.Static<typeof SocialTeachingTheme>;
