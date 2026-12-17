import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createGetDutyByIdApi } from '#src/features/states-of-life/examination/duties/get-by-id.ts'

const duty = {
  id: 3,
  stateOfLifeExaminationId: 1,
  displayOrder: 1,
  title: 'Duty'
}

describe('Get Duty by State of life key and ID', () => {
  it('returns the duty the Dao finds for the key and id', async () => {
    const classUnderTest = createGetDutyByIdApi({
      async getByStateOfLifeKeyAndId(key, id) {
        return key === 'single' && id === 3 ? duty : undefined
      }
    })

    const result = await classUnderTest.getByStateOfLifeKeyAndId('single', 3)

    assert.deepEqual(result, duty)
  })

  it('rejects with a NOT_FOUND AppError when the duty is missing', async () => {
    const classUnderTest = createGetDutyByIdApi({
      async getByStateOfLifeKeyAndId() {
        return undefined
      }
    })

    const result = classUnderTest.getByStateOfLifeKeyAndId('single', 3)

    await assert.rejects(result, {
      name: 'AppError',
      code: 'NOT_FOUND',
      message: 'Duty 3 not found.'
    })
  })
})
