import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createGetGospelSayingByIdApi } from '#src/features/order-of-penance/gospel-sayings/get-by-id.ts'

describe('getById', () => {
  it('returns the row the Dao finds', async () => {
    const row = [{ id: 1, displayOrder: 1, text: 'T', citation: 'Lk 1' }][0]
    const classUnderTest = createGetGospelSayingByIdApi({
      async getById() {
        return row
      }
    })

    const result = await classUnderTest.getById(1)

    assert.deepEqual(result, row)
  })

  it('rejects with a NOT_FOUND AppError naming the key when nothing is found', async () => {
    const classUnderTest = createGetGospelSayingByIdApi({
      async getById() {
        return undefined
      }
    })

    const result = classUnderTest.getById(1)

    await assert.rejects(result, {
      name: 'AppError',
      code: 'NOT_FOUND',
      message: 'Gospel saying 1 not found.'
    })
  })
})
