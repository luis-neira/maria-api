import Type, { type Static } from "typebox";

import { PositiveInt32 } from "../../schemas.ts";

const GospelSayingLink = Type.Object({
	rel: Type.Union([Type.Literal("self"), Type.Literal("questions")]),
	href: Type.String(),
	action: Type.Literal("GET"),
});

export const GospelSaying = Type.Object({
	id: Type.Integer({ minimum: 1 }),
	number: PositiveInt32,
	text: Type.String(),
	citation: Type.String(),
	links: Type.Array(GospelSayingLink),
});

export type GospelSaying = Static<typeof GospelSaying>;
