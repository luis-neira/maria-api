import Type, { type Static } from "typebox";

export const PreliminaryQuestion = Type.Object({
	id: Type.Integer({ minimum: 1 }),
	questionPosition: Type.Integer({ minimum: 1 }),
	text: Type.String(),
});

export type PreliminaryQuestion = Static<typeof PreliminaryQuestion>;
