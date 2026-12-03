import { Type } from "typebox";

const Link = Type.Object({
	rel: Type.String(),
	href: Type.String(),
	action: Type.Literal("GET"),
});

export const Audience = Type.Object({
	key: Type.String(),
	audienceCategoryKey: Type.String(),
	title: Type.String(),
	links: Type.Array(Link),
});
