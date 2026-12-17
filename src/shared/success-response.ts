import {
  type Static,
  type TArray,
  type TObject,
  type TOptional,
  type TProperties,
  type TSchema,
  Type
} from 'typebox'

const Link = Type.Object({
  rel: Type.String(),
  href: Type.String(),
  action: Type.Union([
    Type.Literal('GET'),
    Type.Literal('POST'),
    Type.Literal('PUT'),
    Type.Literal('PATCH'),
    Type.Literal('DELETE')
  ])
})

const Meta = Type.Record(Type.String(), Type.Unknown())

type SuccessOptions = {
  meta?: Static<typeof Meta>
  links?: Static<typeof Link>[]
}

export function successResponse<T>(data: T, options?: SuccessOptions) {
  return { data, ...options }
}

export function makeSuccessSchema<D extends TSchema>(
  data: D
): TObject<{ data: D }>

export function makeSuccessSchema<D extends TSchema>(
  data: D,
  options: { links: true; meta?: undefined }
): TObject<{ data: D; links: TOptional<TArray<typeof Link>> }>

export function makeSuccessSchema<
  D extends TSchema,
  M extends TObject<TProperties>
>(
  data: D,
  options: { meta: M; links?: undefined }
): TObject<{ data: D; meta: TOptional<M> }>

export function makeSuccessSchema<
  D extends TSchema,
  M extends TObject<TProperties>
>(
  data: D,
  options: { meta: M; links: true }
): TObject<{
  data: D
  meta: TOptional<M>
  links: TOptional<TArray<typeof Link>>
}>

export function makeSuccessSchema<D extends TSchema>(
  data: D,
  options: { meta?: undefined; links?: undefined }
): TObject<{ data: D }>

export function makeSuccessSchema(
  data: TSchema,
  options?: { meta?: TObject<TProperties>; links?: true }
) {
  return Type.Object({
    data,
    ...(options?.meta ? { meta: Type.Optional(options.meta) } : {}),
    ...(options?.links ? { links: Type.Optional(Type.Array(Link)) } : {})
  })
}
