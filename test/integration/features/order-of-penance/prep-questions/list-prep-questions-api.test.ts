import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../helpers/seeded-api.ts'

describe('Order of Penance Prep questions API', () => {
  const api = useSeededApi()

  it('lists the Prep questions in display order', async () => {
    const { status, body } = await api.get(
      '/api/order-of-penance/prep-questions'
    )

    assert.equal(status, 200)
    assert.equal(body.data[0].displayOrder, 1)
    assert.equal(
      body.data[1].text,
      'Did I forget, or deliberately fail to mention any grave sins in previous confessions?'
    )
  })
})
