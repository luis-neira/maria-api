import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createDutyQuestionsApi } from '#src/features/states-of-life/examination/duties/questions/list.ts'

describe('duty questions service', () => {
  describe('listByStateOfLifeKeyAndDutyId', () => {
    it('returns the questions the Dao finds for the key and duty id', async () => {
      const questions = [
        { id: 1, stateOfLifeExaminationDutyId: 3, displayOrder: 1, text: 'Q' }
      ]
      const classUnderTest = createDutyQuestionsApi({
        async listByStateOfLifeKeyAndDutyId(key, id) {
          return key === 'single' && id === 3 ? questions : undefined
        }
      })

      const result = await classUnderTest.listByStateOfLifeKeyAndDutyId(
        'single',
        3
      )

      assert.deepEqual(result, questions)
    })

    it('rejects with a NOT_FOUND AppError when the duty does not exist', async () => {
      const classUnderTest = createDutyQuestionsApi({
        async listByStateOfLifeKeyAndDutyId() {
          return undefined
        }
      })

      const result = classUnderTest.listByStateOfLifeKeyAndDutyId('single', 3)

      await assert.rejects(result, {
        name: 'AppError',
        code: 'NOT_FOUND',
        message: 'Duty 3 not found.'
      })
    })
  })
})
