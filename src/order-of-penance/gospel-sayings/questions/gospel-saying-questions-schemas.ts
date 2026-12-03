import Type, { type Static } from "typebox";

export const GospelSayingQuestion = Type.Object({
	id: Type.Integer(),
	orderOfPenanceGospelSayingId: Type.Integer({ minimum: 1 }),
	questionPosition: Type.Integer(),
	text: Type.String(),
});

export type GospelSayingQuestion = Static<typeof GospelSayingQuestion>;
