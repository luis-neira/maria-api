import { S } from "fluent-json-schema";

export const commandmentNumberParams = S.object()
	.prop("number", S.integer().minimum(1).maximum(10).required())
	.valueOf();
