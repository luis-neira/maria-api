import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import type { ChurchPrecept } from '#src/features/church-precepts/church-precept.ts'
import { createGetChurchPreceptByIdApi } from '#src/features/church-precepts/get-by-id/get-church-precept-by-id-service.ts'

function serviceWithStoredChurchPrecepts(churchPrecepts: ChurchPrecept[]) {
  return createGetChurchPreceptByIdApi({
    async findById(id) {
      return churchPrecepts.find(precept => precept.id === id)
    }
  })
}

describe('getById', () => {
  it('returns the Church precept whose id matches, not whose display order matches', async () => {
    const classUnderTest = serviceWithStoredChurchPrecepts([
      { id: 2, displayOrder: 1, text: 'First' },
      { id: 1, displayOrder: 2, text: 'Second' }
    ])

    const result = await classUnderTest.getById(2)

    assert.deepEqual(result, { id: 2, displayOrder: 1, text: 'First' })
  })

  it('rejects with a NOT_FOUND AppError when no Church precept has the id', async () => {
    const classUnderTest = serviceWithStoredChurchPrecepts([
      { id: 1, displayOrder: 1, text: 'First' }
    ])

    const result = classUnderTest.getById(3)

    await assert.rejects(result, { name: 'AppError', code: 'NOT_FOUND' })
  })
})
