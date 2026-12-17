import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { createListSocialTeachingThemesApi } from '#src/features/social-teaching-themes/list.ts'

describe('list', () => {
  it('returns every stored Social Teaching theme', async () => {
    const themes = [{ id: 1, title: 'T', displayOrder: 1 }]
    const classUnderTest = createListSocialTeachingThemesApi({
      async findAll() {
        return themes
      }
    })

    const result = await classUnderTest.list()

    assert.deepEqual(result, themes)
  })
})
