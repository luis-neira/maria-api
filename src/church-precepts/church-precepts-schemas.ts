import { S } from "fluent-json-schema";

export const churchPreceptNumberParams = S.object()
	.prop("number", S.integer().minimum(1).maximum(5).required())
	.valueOf();
