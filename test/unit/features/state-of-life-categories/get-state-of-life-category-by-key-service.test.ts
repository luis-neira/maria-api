import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createGetStateOfLifeCategoryByKeyApi } from '#src/features/state-of-life-categories/get-by-key.ts'

describe('Get State of life category by key', () => {
  it('returns the row the Dao finds', async () => {
    const row = { key: 'lay', title: 'Lay' }
    const classUnderTest = createGetStateOfLifeCategoryByKeyApi({
      async findByKey() {
        return row
      }
    })

    const result = await classUnderTest.getByKey('lay')

    assert.deepEqual(result, row)
  })

  it('rejects with a NOT_FOUND AppError naming the key when nothing is found', async () => {
    const classUnderTest = createGetStateOfLifeCategoryByKeyApi({
      async findByKey() {
        return undefined
      }
    })

    const result = classUnderTest.getByKey('lay')

    await assert.rejects(result, {
      name: 'AppError',
      code: 'NOT_FOUND',
      message: 'State of life category lay not found.'
    })
  })
})
