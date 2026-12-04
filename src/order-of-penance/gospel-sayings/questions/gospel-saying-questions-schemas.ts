import Type, { type Static } from "typebox";

import { PositiveInt32 } from "../../../schemas.ts";

export const GospelSayingQuestion = Type.Object({
	id: Type.Integer(),
	orderOfPenanceGospelSayingId: PositiveInt32,
	questionPosition: Type.Integer(),
	text: Type.String(),
});

export type GospelSayingQuestion = Static<typeof GospelSayingQuestion>;
