import { Type } from "typebox";

export const Audience = Type.Object({
	key: Type.String(),
	audienceCategoryKey: Type.String(),
	title: Type.String(),
});
