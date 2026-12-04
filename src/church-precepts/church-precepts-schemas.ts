import { Type } from "typebox";

export const ChurchPrecept = Type.Object({
	id: Type.Integer(),
	number: Type.Integer({ minimum: 1, maximum: 5 }),
	text: Type.String(),
});

export type ChurchPrecept = Type.Static<typeof ChurchPrecept>;
