import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../helpers/seeded-api.ts'

describe('Get State of life category by key API', () => {
  const api = useSeededApi()

  it('returns the category with the requested key', async () => {
    const { status, body } = await api.get(
      '/api/state-of-life-categories/lay-state'
    )

    assert.equal(status, 200)
    assert.deepEqual(body.data, { key: 'lay-state', title: 'Lay state' })
  })

  it('answers 404 for a category that does not exist', async () => {
    const { status } = await api.get('/api/state-of-life-categories/nope')

    assert.equal(status, 404)
  })
})
