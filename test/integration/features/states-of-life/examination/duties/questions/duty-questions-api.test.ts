import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../../../helpers/seeded-api.ts'

type Duty = { id: number; displayOrder: number; title: string }

describe('State of life Duty questions API', () => {
  const api = useSeededApi(async database => {
    await database.pglite.exec(`
			DELETE FROM state_of_life_examination_questions
			WHERE state_of_life_examination_duty_id IN (
				SELECT d.id FROM state_of_life_examination_duties d
				JOIN state_of_life_examinations e ON e.id = d.state_of_life_examination_id
				WHERE e.state_of_life_key = 'single' AND d.display_order = 1
			);
		`)
  })

  it("lists only the requested Duty's questions in display order", async () => {
    const list = await api.get('/api/states-of-life/married/examination/duties')
    assert.equal(list.status, 200)
    const society: Duty | undefined = list.body.data.find(
      (duty: Duty) => duty.title === 'Responsibilities to society:'
    )
    assert.ok(society)

    const { status, body } = await api.get(
      `/api/states-of-life/married/examination/duties/${society.id}/questions`
    )

    assert.equal(status, 200)
    assert.deepEqual(
      body.data.map(
        (question: { displayOrder: number }) => question.displayOrder
      ),
      [1, 2, 3, 4, 5, 6, 7, 8]
    )
    assert.ok(
      body.data.every(
        (question: { stateOfLifeExaminationDutyId: number }) =>
          question.stateOfLifeExaminationDutyId === society.id
      )
    )
  })

  it('answers 404 for the questions of a Duty that does not exist', async () => {
    const { status } = await api.get(
      '/api/states-of-life/married/examination/duties/999/questions'
    )

    assert.equal(status, 404)
  })

  it('rejects invalid Duty IDs', async () => {
    for (const id of ['abc', '2147483648']) {
      const { status } = await api.get(
        `/api/states-of-life/married/examination/duties/${id}/questions`
      )

      assert.equal(status, 400, id)
    }
  })

  it("answers 404 for a Duty's questions belonging to another State of life", async () => {
    const list = await api.get('/api/states-of-life/married/examination/duties')
    assert.equal(list.status, 200)
    const duty: Duty | undefined = list.body.data.find(
      (duty: Duty) => duty.title === 'Responsibilities to society:'
    )
    assert.ok(duty)
    const existing = await api.get(
      `/api/states-of-life/married/examination/duties/${duty.id}/questions`
    )
    assert.equal(existing.status, 200)

    const other = await api.get(
      `/api/states-of-life/single/examination/duties/${duty.id}/questions`
    )
    assert.equal(other.status, 404)
  })

  it('returns an empty list for a Duty with no questions', async () => {
    const duties = await api.get(
      '/api/states-of-life/single/examination/duties'
    )
    assert.equal(duties.status, 200)
    const duty: Duty | undefined = duties.body.data[0]
    assert.ok(duty)

    const { status, body } = await api.get(
      `/api/states-of-life/single/examination/duties/${duty.id}/questions`
    )

    assert.equal(status, 200)
    assert.deepEqual(body.data, [])
  })
})
