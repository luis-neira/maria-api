import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../helpers/seeded-api.ts'

describe('List States of life API', () => {
  const api = useSeededApi()

  it('lists the States of life', async () => {
    const { status, body } = await api.get('/api/states-of-life')

    assert.equal(status, 200)
    assert.deepEqual(body.data[0], {
      key: 'bishop',
      stateOfLifeCategoryKey: 'clerical-state',
      title: 'Bishop'
    })
  })
})
