import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../helpers/seeded-api.ts'

describe('List Social Teaching themes API', () => {
  const api = useSeededApi()

  it('lists the seven themes in display order', async () => {
    const { status, body } = await api.get('/api/social-teaching-themes')

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map((t: { displayOrder: number }) => t.displayOrder),
      [1, 2, 3, 4, 5, 6, 7]
    )
    assert.equal(body.data[0].title, 'Life and Dignity of the Human Person')
  })
})
