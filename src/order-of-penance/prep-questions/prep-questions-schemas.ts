import Type, { type Static } from "typebox";

export const PrepQuestion = Type.Object({
	id: Type.Integer({ minimum: 1 }),
	displayOrder: Type.Integer({ minimum: 1 }),
	text: Type.String(),
});

export type PrepQuestion = Static<typeof PrepQuestion>;
