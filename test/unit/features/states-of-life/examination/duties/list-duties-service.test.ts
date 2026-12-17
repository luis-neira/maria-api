import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createListDutiesApi } from '#src/features/states-of-life/examination/duties/list.ts'

const duty = {
  id: 3,
  stateOfLifeExaminationId: 1,
  displayOrder: 1,
  title: 'Duty'
}

describe('List Duties by State of life key', () => {
  it('returns the duties the Dao finds', async () => {
    const classUnderTest = createListDutiesApi({
      async listByStateOfLifeKey() {
        return [duty]
      }
    })

    const result = await classUnderTest.listByStateOfLifeKey('single')

    assert.deepEqual(result, [duty])
  })

  it('rejects with a NOT_FOUND AppError when the examination is missing', async () => {
    const classUnderTest = createListDutiesApi({
      async listByStateOfLifeKey() {
        return undefined
      }
    })

    const result = classUnderTest.listByStateOfLifeKey('single')

    await assert.rejects(result, {
      name: 'AppError',
      code: 'NOT_FOUND',
      message: 'State of life examination single not found.'
    })
  })
})
