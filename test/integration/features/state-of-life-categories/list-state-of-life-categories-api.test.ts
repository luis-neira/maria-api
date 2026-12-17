import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../helpers/seeded-api.ts'

describe('List State of life categories API', () => {
  const api = useSeededApi()

  it('lists the categories', async () => {
    const { status, body } = await api.get('/api/state-of-life-categories')

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map((c: { key: string }) => c.key),
      ['clerical-state', 'consecrated-life', 'lay-state']
    )
  })
})
