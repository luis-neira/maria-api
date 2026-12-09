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

type WithProperty<P, K extends string, V> = Omit<P, K> & Record<K, V>;

type WithDefault<N, Default> =
	| Exclude<N, undefined>
	| (undefined extends N ? Default : never);

type Builder<P extends TProperties> = {
	withMeta(
		metaSchema?: undefined,
	): Builder<
		WithProperty<P, "meta", ReturnType<typeof Type.Optional<typeof Meta>>>
	>;
	withMeta<N extends TSchema>(
		metaSchema: N,
	): Builder<WithProperty<P, "meta", ReturnType<typeof Type.Optional<N>>>>;
	withMeta<N extends TSchema | undefined>(
		metaSchema: N,
	): Builder<WithProperty<P, "meta", TOptional<WithDefault<N, typeof Meta>>>>;
	withLinks(): Builder<
		WithProperty<
			P,
			"links",
			ReturnType<typeof Type.Optional<TArray<typeof Link>>>
		>
	>;
	build(): TObject<P>;
};

export type SuccessSchemaBuilder<
	D extends TSchema = TNull,
	M extends TSchema | undefined = undefined,
	L extends boolean = false,
> = Builder<
	{ data: D } & (M extends TSchema
		? { meta: TOptional<M> }
		: Record<never, never>) &
		(L extends true
			? { links: TOptional<TArray<typeof Link>> }
			: Record<never, never>)
>;

function createBuilder<P extends TProperties>(properties: P): Builder<P> {
	function withMeta(
		metaSchema?: undefined,
	): Builder<
		WithProperty<P, "meta", ReturnType<typeof Type.Optional<typeof Meta>>>
	>;
	function withMeta<N extends TSchema>(
		metaSchema: N,
	): Builder<WithProperty<P, "meta", ReturnType<typeof Type.Optional<N>>>>;
	function withMeta<N extends TSchema | undefined>(
		metaSchema: N,
	): Builder<WithProperty<P, "meta", TOptional<WithDefault<N, typeof Meta>>>>;
	function withMeta(metaSchema?: TSchema | null) {
		const { meta: _meta, ...rest } = properties;

		return createBuilder({ ...rest, meta: Type.Optional(metaSchema ?? Meta) });
	}

	return {
		withMeta,
		withLinks: () => {
			const { links: _links, ...rest } = properties;

			return createBuilder({ ...rest, links: Type.Optional(Type.Array(Link)) });
		},
		build: () => Type.Object(properties),
	};
}

export function makeSuccessSchema(
	data?: undefined,
): Builder<{ data: ReturnType<typeof Type.Null> }>;

export function makeSuccessSchema<D extends TSchema>(
	data: D,
): Builder<{ data: D }>;

export function makeSuccessSchema<D extends TSchema | undefined>(
	data: D,
): Builder<{ data: WithDefault<D, TNull> }>;

export function makeSuccessSchema(data?: TSchema | null) {
	return createBuilder({ data: data ?? Type.Null() });
}
