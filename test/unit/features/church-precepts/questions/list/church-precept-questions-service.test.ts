import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createChurchPreceptQuestionsApi } from '#src/features/church-precepts/questions/list/church-precept-questions-service.ts'

type Question = {
  id: number
  churchPreceptId: number
  displayOrder: number
  text: string
}

// Mirrors the repository contract: undefined for a missing Church precept,
// [] for an existing Church precept without questions.
function serviceWithQuestionsByChurchPreceptId(
  questionsById: Record<number, Question[]>
) {
  return createChurchPreceptQuestionsApi({
    async findByChurchPreceptId(id) {
      return questionsById[id]
    }
  })
}

describe('church precept questions service', () => {
  describe('listByChurchPreceptId', () => {
    it('returns the Examination questions of the requested Church precept', async () => {
      const classUnderTest = serviceWithQuestionsByChurchPreceptId({
        1: [
          {
            id: 7,
            churchPreceptId: 1,
            displayOrder: 1,
            text: 'First?'
          }
        ],
        2: [
          {
            id: 8,
            churchPreceptId: 2,
            displayOrder: 1,
            text: 'Other?'
          }
        ]
      })

      const result = await classUnderTest.listByChurchPreceptId(1)

      assert.deepEqual(result, [
        { id: 7, churchPreceptId: 1, displayOrder: 1, text: 'First?' }
      ])
    })

    it('returns an empty list for an existing Church precept without questions', async () => {
      const classUnderTest = serviceWithQuestionsByChurchPreceptId({
        2: []
      })

      const result = await classUnderTest.listByChurchPreceptId(2)

      assert.deepEqual(result, [])
    })

    it('rejects with a NOT_FOUND AppError when the Church precept does not exist', async () => {
      const classUnderTest = serviceWithQuestionsByChurchPreceptId({
        2: []
      })

      const result = classUnderTest.listByChurchPreceptId(3)

      await assert.rejects(result, { name: 'AppError', code: 'NOT_FOUND' })
    })
  })
})
