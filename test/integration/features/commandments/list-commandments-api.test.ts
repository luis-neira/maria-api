import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../helpers/seeded-api.ts'

describe('List Commandments API', () => {
  const api = useSeededApi()

  it('lists the ten Commandments in numeric order', async () => {
    const { status, body } = await api.get('/api/commandments')

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map((c: { number: number }) => c.number),
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    )
  })
})
