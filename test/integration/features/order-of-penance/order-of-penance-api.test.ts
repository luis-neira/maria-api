import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../helpers/seeded-api.ts'

describe('Order of Penance API', () => {
  const api = useSeededApi()

  it('links the form to its Prep questions and Gospel sayings', async () => {
    const { status, body } = await api.get('/api/order-of-penance')

    assert.equal(status, 200)
    assert.deepEqual(body, {
      data: null,
      links: [
        {
          rel: 'prep-questions',
          href: '/api/order-of-penance/prep-questions',
          action: 'GET'
        },
        {
          rel: 'gospel-sayings',
          href: '/api/order-of-penance/gospel-sayings',
          action: 'GET'
        }
      ]
    })
  })
})
