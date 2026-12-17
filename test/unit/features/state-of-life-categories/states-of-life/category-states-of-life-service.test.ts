import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createCategoryStatesOfLifeApi } from '#src/features/state-of-life-categories/states-of-life/list.ts'

describe('category states of life service', () => {
  describe('listByCategoryKey', () => {
    it('returns the rows the Dao finds', async () => {
      const rows = [
        { key: 'single', stateOfLifeCategoryKey: 'lay', title: 'Single' }
      ]
      const classUnderTest = createCategoryStatesOfLifeApi({
        async listByCategoryKey() {
          return rows
        }
      })

      const result = await classUnderTest.listByCategoryKey('lay')

      assert.deepEqual(result, rows)
    })

    it('returns an empty list when the parent exists without rows', async () => {
      const classUnderTest = createCategoryStatesOfLifeApi({
        async listByCategoryKey() {
          return []
        }
      })

      const result = await classUnderTest.listByCategoryKey('lay')

      assert.deepEqual(result, [])
    })

    it('rejects with a NOT_FOUND AppError when the parent does not exist', async () => {
      const classUnderTest = createCategoryStatesOfLifeApi({
        async listByCategoryKey() {
          return undefined
        }
      })

      const result = classUnderTest.listByCategoryKey('lay')

      await assert.rejects(result, {
        name: 'AppError',
        code: 'NOT_FOUND',
        message: 'State of life category lay not found.'
      })
    })
  })
})
