import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../helpers/seeded-api.ts'

describe('Get State of life by key API', () => {
  const api = useSeededApi()

  it('returns the State of life with the requested key', async () => {
    const { status, body } = await api.get('/api/states-of-life/married')

    assert.equal(status, 200)
    assert.deepEqual(body.data, {
      key: 'married',
      stateOfLifeCategoryKey: 'lay-state',
      title: 'Married'
    })
  })

  it('answers 404 for a State of life that does not exist', async () => {
    const { status } = await api.get('/api/states-of-life/nope')

    assert.equal(status, 404)
  })
})
