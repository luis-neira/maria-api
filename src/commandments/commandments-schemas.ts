import { Type } from "typebox";

export const commandmentNumberParams = Type.Object({
	number: Type.Integer({ minimum: 1, maximum: 10 }),
});
