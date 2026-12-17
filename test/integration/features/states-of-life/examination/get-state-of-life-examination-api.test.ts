import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../helpers/seeded-api.ts'

describe('State of life Examination of Conscience API', () => {
  const api = useSeededApi()

  it('returns the examination written for a State of life', async () => {
    const { status, body } = await api.get(
      '/api/states-of-life/married/examination'
    )

    assert.equal(status, 200)
    assert.equal(
      body.data.title,
      'An Examination of Conscience for Married Persons'
    )
  })

  it('answers 404 for the examination of a State of life that does not exist', async () => {
    const { status } = await api.get('/api/states-of-life/nope/examination')

    assert.equal(status, 404)
  })
})
