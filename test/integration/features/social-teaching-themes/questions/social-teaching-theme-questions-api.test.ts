import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../helpers/seeded-api.ts'

describe('Social Teaching theme Examination questions API', () => {
  const api = useSeededApi(async database => {
    await database.pglite.exec(
      `DELETE FROM social_teaching_questions WHERE social_teaching_theme_id = 2`
    )
  })

  it("lists a theme's questions in display order", async () => {
    const { status, body } = await api.get(
      '/api/social-teaching-themes/1/questions'
    )

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map(
        (question: { displayOrder: number }) => question.displayOrder
      ),
      [1, 2, 3]
    )
    assert.equal(
      body.data[0].text,
      'Do I give special attention to the needs of the poor and vulnerable in my community and in the world?'
    )
  })

  it('answers 404 for the questions of a theme that does not exist', async () => {
    const { status } = await api.get(
      '/api/social-teaching-themes/999/questions'
    )

    assert.equal(status, 404)
  })

  it('rejects invalid Social Teaching theme IDs', async () => {
    for (const id of ['abc', '2147483648']) {
      const { status } = await api.get(
        `/api/social-teaching-themes/${id}/questions`
      )

      assert.equal(status, 400, id)
    }
  })

  it('returns an empty list for an existing Social Teaching theme', async () => {
    const { status, body } = await api.get(
      '/api/social-teaching-themes/2/questions'
    )

    assert.equal(status, 200)
    assert.deepEqual(body.data, [])
  })
})
