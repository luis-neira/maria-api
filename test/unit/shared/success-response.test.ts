import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { Type } from 'typebox'

import { makeSuccessSchema, successResponse } from '#shared/success-response.ts'

describe('successResponse', () => {
  it('preserves undefined data instead of replacing it with null', () => {
    assert.deepEqual(successResponse(undefined), { data: undefined })
  })
})

describe('makeSuccessSchema', () => {
  it('requires data and includes only the supplied data schema', () => {
    const data = Type.String()
    const schema = makeSuccessSchema(data)
    assert.deepEqual(schema, Type.Object({ data }))
  })
  it('includes optional links using the shared link contract', () => {
    const schema = makeSuccessSchema(Type.Null(), { links: true })
    const link = Type.Object({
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
    assert.deepEqual(
      schema,
      Type.Object({
        data: Type.Null(),
        links: Type.Optional(Type.Array(link))
      })
    )
  })

  it('includes optional custom metadata', () => {
    const meta = Type.Object({ count: Type.Number() })
    const schema = makeSuccessSchema(Type.String(), { meta })
    assert.deepEqual(
      schema,
      Type.Object({ data: Type.String(), meta: Type.Optional(meta) })
    )
  })

  it('allows metadata and links together', () => {
    const meta = Type.Object({ count: Type.Number() })
    const schema = makeSuccessSchema(Type.String(), { meta, links: true })
    assert.deepEqual(schema.required, ['data'])
    assert.deepEqual(Object.keys(schema.properties), ['data', 'meta', 'links'])
    assert.deepEqual(schema.properties.meta, Type.Optional(meta))
    assert.ok(schema.properties.links)
  })

  it('retains selected schema types and rejects invalid calls', () => {
    const data = Type.Object({ name: Type.String() })
    const meta = Type.Object({ count: Type.Number() })
    const plain = makeSuccessSchema(data)
    const full = makeSuccessSchema(data, { meta, links: true })
    const typedData: typeof data = full.properties.data
    const typedMeta: typeof meta = full.properties.meta
    // @ts-expect-error Unselected metadata is absent from the type.
    assert.equal(plain.properties.meta, undefined)
    // @ts-expect-error Unselected links are absent from the type.
    assert.equal(plain.properties.links, undefined)

    const invalidCalls = () => {
      // @ts-expect-error Data is required.
      makeSuccessSchema()
      // @ts-expect-error Inline options cannot have unsupported properties.
      makeSuccessSchema(data, { unknown: true })
      // @ts-expect-error Metadata must be an object schema.
      makeSuccessSchema(data, { meta: Type.String() })
    }

    void invalidCalls
    assert.deepEqual(typedData, data)
    assert.deepEqual(typedMeta, Type.Optional(meta))
  })
})
