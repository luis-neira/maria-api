import { Type } from "typebox";

export const churchPreceptNumberParams = Type.Object({
	number: Type.Integer({ minimum: 1, maximum: 5 }),
});
