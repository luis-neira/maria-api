import { Type } from "typebox";

export const CommandmentSchema = Type.Object({
	number: Type.Integer({ minimum: 1, maximum: 10 }),
	text: Type.String(),
});

export type Commandment = Type.Static<typeof CommandmentSchema>;
