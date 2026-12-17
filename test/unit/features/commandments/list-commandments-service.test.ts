import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createListCommandmentsApi } from '#src/features/commandments/list.ts'

type Commandment = { number: number; text: string }

function serviceWithStoredCommandments(commandments: Commandment[]) {
  return createListCommandmentsApi({
    async findAll() {
      return commandments
    }
  })
}

describe('list', () => {
  it('returns every stored Commandment', async () => {
    const classUnderTest = serviceWithStoredCommandments([
      { number: 1, text: 'First' },
      { number: 2, text: 'Second' }
    ])

    const result = await classUnderTest.list()

    assert.deepEqual(result, [
      { number: 1, text: 'First' },
      { number: 2, text: 'Second' }
    ])
  })
})
