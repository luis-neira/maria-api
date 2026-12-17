import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../helpers/seeded-api.ts'

describe('List Gospel sayings API', () => {
  const api = useSeededApi()

  it('lists the three Gospel sayings in display order', async () => {
    const { status, body } = await api.get(
      '/api/order-of-penance/gospel-sayings'
    )

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map((s: { citation: string }) => s.citation),
      ['Mt 22:37', 'Jn 15:12', 'Jn 14:21']
    )
  })
})
