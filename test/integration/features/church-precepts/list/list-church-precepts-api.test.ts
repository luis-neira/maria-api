import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../helpers/seeded-api.ts'

describe('List Church precepts API', () => {
  const api = useSeededApi()

  it('lists the five Church precepts in display order', async () => {
    const { status, body } = await api.get('/api/church-precepts')

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map((p: { displayOrder: number }) => p.displayOrder),
      [1, 2, 3, 4, 5]
    )
  })
})
