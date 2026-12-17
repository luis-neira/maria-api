import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createListStateOfLifeCategoriesApi } from '#src/features/state-of-life-categories/list.ts'

describe('List State of life categories', () => {
  it('returns every stored row', async () => {
    const rows = [{ key: 'lay', title: 'Lay' }]
    const classUnderTest = createListStateOfLifeCategoriesApi({
      async findAll() {
        return rows
      }
    })

    const result = await classUnderTest.list()

    assert.deepEqual(result, rows)
  })
})
