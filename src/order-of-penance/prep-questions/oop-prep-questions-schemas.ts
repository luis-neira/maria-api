import Type, { type Static } from "typebox";

export const OopPrepQuestion = Type.Object({
	id: Type.Integer({ minimum: 1 }),
	displayOrder: Type.Integer({ minimum: 1 }),
	text: Type.String(),
});

export type OopPrepQuestion = Static<typeof OopPrepQuestion>;
