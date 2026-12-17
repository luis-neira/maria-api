import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createSocialTeachingThemeQuestionsApi } from '#src/features/social-teaching-themes/questions/list.ts'

describe('social teaching theme questions service', () => {
  describe('listByThemeId', () => {
    it('returns the rows the Dao finds', async () => {
      const rows = [
        { id: 1, socialTeachingThemeId: 4, displayOrder: 1, text: 'Q' }
      ]
      const classUnderTest = createSocialTeachingThemeQuestionsApi({
        async findByThemeId() {
          return rows
        }
      })

      const result = await classUnderTest.listByThemeId(4)

      assert.deepEqual(result, rows)
    })

    it('returns an empty list when the parent exists without rows', async () => {
      const classUnderTest = createSocialTeachingThemeQuestionsApi({
        async findByThemeId() {
          return []
        }
      })

      const result = await classUnderTest.listByThemeId(4)

      assert.deepEqual(result, [])
    })

    it('rejects with a NOT_FOUND AppError when the parent does not exist', async () => {
      const classUnderTest = createSocialTeachingThemeQuestionsApi({
        async findByThemeId() {
          return undefined
        }
      })

      const result = classUnderTest.listByThemeId(4)

      await assert.rejects(result, {
        name: 'AppError',
        code: 'NOT_FOUND',
        message: 'Social Teaching theme 4 not found.'
      })
    })
  })
})
