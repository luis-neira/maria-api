import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../helpers/seeded-api.ts'

describe('States of life by category API', () => {
  const api = useSeededApi(async database => {
    await database.pglite.exec(
      `INSERT INTO state_of_life_categories (key, title) VALUES ('empty', 'Empty category')`
    )
  })

  it('lists only the States of life belonging to the category', async () => {
    const { status, body } = await api.get(
      '/api/state-of-life-categories/lay-state/states-of-life'
    )

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map((s: { key: string }) => s.key),
      ['married', 'single', 'widowed']
    )
  })

  it('answers 404 for the States of life of a category that does not exist', async () => {
    const { status } = await api.get(
      '/api/state-of-life-categories/nope/states-of-life'
    )

    assert.equal(status, 404)
  })

  it('returns an empty list for an existing category', async () => {
    const { status, body } = await api.get(
      '/api/state-of-life-categories/empty/states-of-life'
    )

    assert.equal(status, 200)
    assert.deepEqual(body.data, [])
  })
})
