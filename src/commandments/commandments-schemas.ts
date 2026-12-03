import { Type } from "typebox";

export const Commandment = Type.Object({
	id: Type.Integer(),
	number: Type.Integer({ minimum: 1, maximum: 10 }),
	text: Type.String(),
});

export type Commandment = Type.Static<typeof Commandment>;
