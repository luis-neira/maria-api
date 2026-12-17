import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../../helpers/seeded-api.ts'

describe('Gospel saying Examination questions API', () => {
  const api = useSeededApi(async database => {
    await database.pglite.exec(
      `DELETE FROM order_of_penance_questions WHERE order_of_penance_gospel_saying_id = 2`
    )
  })

  it("lists a Gospel saying's questions in display order", async () => {
    const { status, body } = await api.get(
      '/api/order-of-penance/gospel-sayings/1/questions'
    )

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map(
        (question: { displayOrder: number }) => question.displayOrder
      ),
      [1, 2, 3, 4, 5, 6]
    )
    assert.equal(body.data[0].orderOfPenanceGospelSayingId, 1)
  })

  it('answers 404 for the questions of a Gospel saying that does not exist', async () => {
    const { status } = await api.get(
      '/api/order-of-penance/gospel-sayings/999/questions'
    )

    assert.equal(status, 404)
  })

  it('rejects invalid Gospel saying IDs', async () => {
    for (const id of ['abc', '2147483648']) {
      const { status } = await api.get(
        `/api/order-of-penance/gospel-sayings/${id}/questions`
      )

      assert.equal(status, 400, id)
    }
  })

  it('returns an empty list for an existing Gospel saying', async () => {
    const { status, body } = await api.get(
      '/api/order-of-penance/gospel-sayings/2/questions'
    )

    assert.equal(status, 200)
    assert.deepEqual(body.data, [])
  })
})
