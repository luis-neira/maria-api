import Type, { type Static } from "typebox";

import { PositiveInt32 } from "#shared/schemas.ts";

export const GospelSayingSchema = Type.Object({
	id: PositiveInt32,
	displayOrder: PositiveInt32,
	text: Type.String(),
	citation: Type.String(),
});

export type GospelSaying = Static<typeof GospelSayingSchema>;
