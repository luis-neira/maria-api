import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../../helpers/seeded-api.ts'

describe('Church precept Examination questions API', () => {
  const api = useSeededApi(async database => {
    await database.pglite.exec(
      `DELETE FROM church_precept_questions WHERE church_precept_id = 2`
    )
  })

  it("lists a Church precept's questions in display order", async () => {
    const { status, body } = await api.get('/api/church-precepts/1/questions')

    assert.equal(status, 200)
    assert.equal(
      body.data[0].text,
      'Have I missed Mass on a Sunday or Holy Day of Obligation without a serious reason?'
    )
    assert.deepEqual(
      body.data.map((q: { displayOrder: number }) => q.displayOrder),
      [1, 2]
    )
  })

  it('answers 404 for the questions of a Church precept that does not exist', async () => {
    const { status } = await api.get('/api/church-precepts/999/questions')

    assert.equal(status, 404)
  })

  it('rejects invalid Church precept IDs', async () => {
    for (const id of ['abc', '0', '-1', '2147483648']) {
      const { status } = await api.get(`/api/church-precepts/${id}/questions`)

      assert.equal(status, 400, id)
    }
  })

  it('returns an empty list for an existing Church precept', async () => {
    const { status, body } = await api.get('/api/church-precepts/2/questions')

    assert.equal(status, 200)
    assert.deepEqual(body.data, [])
  })
})
