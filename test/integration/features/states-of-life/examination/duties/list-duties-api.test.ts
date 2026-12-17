import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../../helpers/seeded-api.ts'

type Duty = { id: number; displayOrder: number; title: string }

describe('List State of life examination Duties API', () => {
  const api = useSeededApi(async database => {
    await database.pglite.exec(
      `INSERT INTO state_of_life_examinations (state_of_life_key, title) VALUES ('widowed', 'Examination without Duties')`
    )
  })

  it("lists a State of life's Duties in display order", async () => {
    const { status, body } = await api.get(
      '/api/states-of-life/married/examination/duties'
    )

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map((d: Duty) => d.title),
      [
        'Responsibilities to God:',
        'Responsibilities to my spouse:',
        'Responsibilities to children:',
        'Responsibilities to society:'
      ]
    )
    assert.deepEqual(
      body.data.map((d: Duty) => d.displayOrder),
      [1, 2, 3, 4]
    )
  })

  it('answers 404 for the Duties of a State of life that does not exist', async () => {
    const { status } = await api.get(
      '/api/states-of-life/nope/examination/duties'
    )

    assert.equal(status, 404)
  })

  it('returns an empty list for an examination with no Duties', async () => {
    const { status, body } = await api.get(
      '/api/states-of-life/widowed/examination/duties'
    )

    assert.equal(status, 200)
    assert.deepEqual(body.data, [])
  })
})
