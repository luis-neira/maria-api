import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createGetStateOfLifeExaminationApi } from '#src/features/states-of-life/examination/get-by-state-of-life-key.ts'

describe('state of life examination service', () => {
  describe('getByStateOfLifeKey', () => {
    it('returns the examination the Dao finds', async () => {
      const examination = { id: 1, stateOfLifeKey: 'single', title: 'T' }
      const classUnderTest = createGetStateOfLifeExaminationApi({
        async getByStateOfLifeKey() {
          return examination
        }
      })

      const result = await classUnderTest.getByStateOfLifeKey('single')

      assert.deepEqual(result, examination)
    })

    it('rejects with a NOT_FOUND AppError when there is no examination', async () => {
      const classUnderTest = createGetStateOfLifeExaminationApi({
        async getByStateOfLifeKey() {
          return undefined
        }
      })

      const result = classUnderTest.getByStateOfLifeKey('single')

      await assert.rejects(result, {
        name: 'AppError',
        code: 'NOT_FOUND',
        message: 'State of life examination single not found.'
      })
    })
  })
})
