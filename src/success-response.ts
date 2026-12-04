import { type TSchema, Type } from "typebox";

export function successResponse<T extends TSchema>(data: T) {
	return Type.Object({
		data,
		meta: Type.Optional(Type.Record(Type.String(), Type.Unknown())),
	});
}
