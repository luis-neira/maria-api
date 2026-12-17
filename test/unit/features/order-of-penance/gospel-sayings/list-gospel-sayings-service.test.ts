import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createListGospelSayingsApi } from '#src/features/order-of-penance/gospel-sayings/list.ts'

describe('list', () => {
  it('returns every stored row', async () => {
    const rows = [{ id: 1, displayOrder: 1, text: 'T', citation: 'Lk 1' }]
    const classUnderTest = createListGospelSayingsApi({
      async list() {
        return rows
      }
    })

    const result = await classUnderTest.list()

    assert.deepEqual(result, rows)
  })
})
