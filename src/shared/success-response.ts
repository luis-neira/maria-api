import {
	type Static,
	type TArray,
	type TNull,
	type TObject,
	type TOptional,
	type TProperties,
	type TSchema,
	Type,
} from "typebox";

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

type SuccessOptions = {
	meta?: Static<typeof Meta>;
	links?: Static<typeof Link>[];
};

export function successResponse<T>(data: T, options?: SuccessOptions) {
	return { data, ...options };
}

export function createSuccessSchema<T extends TSchema = TNull>(data?: T) {
	return Type.Object({
		data: (data ?? Type.Null()) as T,
		meta: Type.Optional(Meta),
		links: Type.Optional(Type.Array(Link)),
	});
}

type MetaSchema = TSchema;
type LinksSchema = TArray<typeof Link>;

type SuccessSchemaProperties<
	D extends TSchema,
	M extends MetaSchema | undefined,
	L extends boolean,
> = { data: D } & (M extends MetaSchema
	? { meta: TOptional<M> }
	: Record<never, never>) &
	(L extends true ? { links: TOptional<LinksSchema> } : Record<never, never>);

export type SuccessSchemaBuilder<
	D extends TSchema = TNull,
	M extends MetaSchema | undefined = undefined,
	L extends boolean = false,
> = {
	withMeta<N extends MetaSchema = typeof Meta>(
		metaSchema?: N,
	): SuccessSchemaBuilder<D, N, L>;
	withLinks(): SuccessSchemaBuilder<D, M, true>;
	build(): TObject<SuccessSchemaProperties<D, M, L>>;
};

function createBuilder<
	D extends TSchema,
	M extends MetaSchema | undefined,
	L extends boolean,
>(data: D, meta: M, links: L): SuccessSchemaBuilder<D, M, L> {
	return {
		withMeta: <N extends MetaSchema = typeof Meta>(metaSchema?: N) =>
			createBuilder(data, (metaSchema ?? Meta) as N, links),
		withLinks: () => createBuilder(data, meta, true as const),
		build: () => {
			const properties: TProperties = { data };

			if (meta) {
				properties.meta = Type.Optional(meta);
			}

			if (links) {
				properties.links = Type.Optional(Type.Array(Link));
			}

			return Type.Object(properties) as unknown as TObject<
				SuccessSchemaProperties<D, M, L>
			>;
		},
	};
}

export function makeSuccessSchema<D extends TSchema = TNull>(
	data?: D,
): SuccessSchemaBuilder<D> {
	return createBuilder((data ?? Type.Null()) as D, undefined, false);
}
