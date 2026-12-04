import { Type } from "typebox";

export const AudienceCategory = Type.Object({
	key: Type.String(),
	title: Type.String(),
});
