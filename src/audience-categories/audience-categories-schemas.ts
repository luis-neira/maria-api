import { Type } from "typebox";

export const AudienceCategory = Type.Object({
	key: Type.String(),
	title: Type.String(),
	links: Type.Array(
		Type.Object({
			rel: Type.String(),
			href: Type.String(),
			action: Type.Literal("GET"),
		}),
	),
});
