import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createGetStateOfLifeByKeyApi } from '#src/features/states-of-life/get-by-key.ts'

describe('Get State of life by key', () => {
  it('returns the row the Dao finds', async () => {
    const row = {
      key: 'single',
      stateOfLifeCategoryKey: 'lay',
      title: 'Single'
    }
    const classUnderTest = createGetStateOfLifeByKeyApi({
      async getByKey() {
        return row
      }
    })

    const result = await classUnderTest.getByKey('single')

    assert.deepEqual(result, row)
  })

  it('rejects with a NOT_FOUND AppError naming the key when nothing is found', async () => {
    const classUnderTest = createGetStateOfLifeByKeyApi({
      async getByKey() {
        return undefined
      }
    })

    const result = classUnderTest.getByKey('single')

    await assert.rejects(result, {
      name: 'AppError',
      code: 'NOT_FOUND',
      message: 'State of life single not found.'
    })
  })
})
