import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createListStatesOfLifeApi } from '#src/features/states-of-life/list.ts'

describe('List States of life', () => {
  it('returns every stored row', async () => {
    const rows = [
      { key: 'single', stateOfLifeCategoryKey: 'lay', title: 'Single' }
    ]
    const classUnderTest = createListStatesOfLifeApi({
      async list() {
        return rows
      }
    })

    const result = await classUnderTest.list()

    assert.deepEqual(result, rows)
  })
})
