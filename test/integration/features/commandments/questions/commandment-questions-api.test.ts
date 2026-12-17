import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../helpers/seeded-api.ts'

describe('Commandment Examination questions API', () => {
  const api = useSeededApi(async database => {
    await database.pglite.exec(
      `DELETE FROM commandment_questions WHERE commandment_number = 4`
    )
  })

  it('returns 404 for questions of a missing Commandment', async () => {
    const { status, body } = await api.get('/api/commandments/11/questions')

    assert.equal(status, 404)
    assert.equal(body.detail, 'Commandment 11 not found.')
  })

  it("lists a Commandment's questions in display order", async () => {
    const { status, body } = await api.get('/api/commandments/3/questions')

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map((q: { displayOrder: number }) => q.displayOrder),
      [1, 2, 3]
    )
    assert.equal(
      body.data[0].text,
      'Do I go to Mass every Sunday (or Saturday Vigil) and on Holy Days of Obligation?'
    )
  })

  it('rejects invalid Commandment numbers', async () => {
    for (const number of ['abc', '0', '-1', '2147483648']) {
      const { status } = await api.get(`/api/commandments/${number}/questions`)

      assert.equal(status, 400, number)
    }
  })

  it('returns an empty list for an existing Commandment', async () => {
    const { status, body } = await api.get('/api/commandments/4/questions')

    assert.equal(status, 200)
    assert.deepEqual(body.data, [])
  })
})
