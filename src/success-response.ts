import { type TNull, type TSchema, Type } from "typebox";

const Link = Type.Object({
	rel: Type.String(),
	href: Type.String(),
	action: Type.Union([
		Type.Literal("GET"),
		Type.Literal("POST"),
		Type.Literal("PUT"),
		Type.Literal("PATCH"),
		Type.Literal("DELETE"),
	]),
});

const Meta = Type.Record(Type.String(), Type.Unknown());

export function createSuccessSchema<T extends TSchema = TNull>(data?: T) {
	return Type.Object({
		data: (data ?? Type.Null()) as T,
		meta: Type.Optional(Meta),
		links: Type.Optional(Type.Array(Link)),
	});
}
