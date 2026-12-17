import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createGospelSayingQuestionsApi } from '#src/features/order-of-penance/gospel-sayings/questions/list.ts'

describe('gospel saying questions service', () => {
  describe('listByGospelSayingId', () => {
    it('returns the rows the Dao finds', async () => {
      const rows = [
        { id: 1, orderOfPenanceGospelSayingId: 4, displayOrder: 1, text: 'Q' }
      ]
      const classUnderTest = createGospelSayingQuestionsApi({
        async findByGospelSayingId() {
          return rows
        }
      })

      const result = await classUnderTest.listByGospelSayingId(4)

      assert.deepEqual(result, rows)
    })

    it('returns an empty list when the parent exists without rows', async () => {
      const classUnderTest = createGospelSayingQuestionsApi({
        async findByGospelSayingId() {
          return []
        }
      })

      const result = await classUnderTest.listByGospelSayingId(4)

      assert.deepEqual(result, [])
    })

    it('rejects with a NOT_FOUND AppError when the parent does not exist', async () => {
      const classUnderTest = createGospelSayingQuestionsApi({
        async findByGospelSayingId() {
          return undefined
        }
      })

      const result = classUnderTest.listByGospelSayingId(4)

      await assert.rejects(result, {
        name: 'AppError',
        code: 'NOT_FOUND',
        message: 'Gospel saying 4 not found.'
      })
    })
  })
})
