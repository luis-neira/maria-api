import { Type } from "typebox";

export const MAX_INT32 = 2147483647;

export const PositiveInt32 = Type.Integer({ minimum: 1, maximum: MAX_INT32 });
