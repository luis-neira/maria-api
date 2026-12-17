import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../helpers/seeded-api.ts'

describe('Get Social Teaching theme by ID API', () => {
  const api = useSeededApi()

  it('returns the theme with the requested id', async () => {
    const { status, body } = await api.get('/api/social-teaching-themes/1')

    assert.equal(status, 200)
    assert.equal(body.data.title, 'Option for the Poor and Vulnerable')
  })

  it('answers 404 for a theme that does not exist', async () => {
    const { status } = await api.get('/api/social-teaching-themes/999')

    assert.equal(status, 404)
  })

  it('rejects invalid Social Teaching theme IDs', async () => {
    for (const id of ['abc', '2147483648']) {
      const { status } = await api.get(`/api/social-teaching-themes/${id}`)

      assert.equal(status, 400, id)
    }
  })
})
