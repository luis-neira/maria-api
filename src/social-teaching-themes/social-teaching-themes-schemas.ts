import { Type } from "typebox";

export const SocialTeachingTheme = Type.Object({
	id: Type.Integer({ minimum: 1 }),
	title: Type.String(),
	order: Type.Integer(),
});

export type SocialTeachingTheme = Type.Static<typeof SocialTeachingTheme>;
