import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import type { ChurchPrecept } from '#src/features/church-precepts/church-precept.ts'
import { createListChurchPreceptsApi } from '#src/features/church-precepts/list/list-church-precepts-service.ts'

function serviceWithStoredChurchPrecepts(churchPrecepts: ChurchPrecept[]) {
  return createListChurchPreceptsApi({
    async findAll() {
      return churchPrecepts
    }
  })
}

describe('list', () => {
  it('returns every stored Church precept', async () => {
    const classUnderTest = serviceWithStoredChurchPrecepts([
      { id: 1, displayOrder: 1, text: 'First' },
      { id: 2, displayOrder: 2, text: 'Second' }
    ])

    const result = await classUnderTest.list()

    assert.deepEqual(result, [
      { id: 1, displayOrder: 1, text: 'First' },
      { id: 2, displayOrder: 2, text: 'Second' }
    ])
  })
})
