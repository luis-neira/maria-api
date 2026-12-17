import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createGetSocialTeachingThemeByIdApi } from '#src/features/social-teaching-themes/get-by-id.ts'

type SocialTeachingTheme = { id: number; title: string; displayOrder: number }

function serviceWithStoredThemes(themes: SocialTeachingTheme[]) {
  return createGetSocialTeachingThemeByIdApi({
    async findById(id) {
      return themes.find(theme => theme.id === id)
    }
  })
}

describe('getById', () => {
  it('returns the Social Teaching theme whose id matches', async () => {
    const classUnderTest = serviceWithStoredThemes([
      { id: 2, title: 'Second', displayOrder: 2 },
      { id: 1, title: 'First', displayOrder: 1 }
    ])

    const result = await classUnderTest.getById(1)

    assert.deepEqual(result, { id: 1, title: 'First', displayOrder: 1 })
  })

  it('rejects with a NOT_FOUND AppError naming the id when nothing is found', async () => {
    const classUnderTest = serviceWithStoredThemes([])

    const result = classUnderTest.getById(1)

    await assert.rejects(result, {
      name: 'AppError',
      code: 'NOT_FOUND',
      message: 'Social Teaching theme 1 not found.'
    })
  })
})
