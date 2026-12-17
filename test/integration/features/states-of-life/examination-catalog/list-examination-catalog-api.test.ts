import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../helpers/seeded-api.ts'

const generalExaminations = [
  {
    title: 'Ten Commandments',
    resourceType: 'commandments',
    path: '/api/commandments'
  },
  {
    title: 'Church precepts',
    resourceType: 'church-precepts',
    path: '/api/church-precepts'
  },
  {
    title: 'Order of Penance',
    resourceType: 'order-of-penance',
    path: '/api/order-of-penance'
  },
  {
    title: 'Catholic Social Teaching',
    resourceType: 'social-teaching-themes',
    path: '/api/social-teaching-themes'
  }
]

describe('Examination catalog API', () => {
  const api = useSeededApi(async ({ pglite }) => {
    await pglite.exec(`
			DELETE FROM commandment_questions;
			DELETE FROM church_precept_questions;
			DELETE FROM order_of_penance_prep_questions;
			DELETE FROM order_of_penance_questions;
			DELETE FROM social_teaching_questions;

			INSERT INTO state_of_life_examinations (state_of_life_key, title)
			VALUES ('priest', 'Examination for Priests');
		`)
  })

  it('lists the four general examinations in order even without questions or an applicable examination', async () => {
    const { status, body } = await api.get(
      '/api/states-of-life/bishop/examination-catalog'
    )

    assert.equal(status, 200)
    assert.deepEqual(body, { data: generalExaminations })

    for (const { path } of generalExaminations) {
      assert.equal((await api.get(path)).status, 200, path)
    }
  })

  it('appends the stored examination and links to its existing resource', async () => {
    const catalog = await api.get(
      '/api/states-of-life/priest/examination-catalog'
    )
    const examination = {
      title: 'Examination for Priests',
      resourceType: 'state-of-life-examination',
      path: '/api/states-of-life/priest/examination'
    }

    assert.equal(catalog.status, 200)
    assert.deepEqual(catalog.body, {
      data: [...generalExaminations, examination]
    })

    const resource = await api.get(examination.path)

    assert.equal(resource.status, 200)
    assert.equal(resource.body.data.stateOfLifeKey, 'priest')
    assert.equal(resource.body.data.title, examination.title)
  })

  it('returns a not-found error for an unknown State of life', async () => {
    const { status, body } = await api.get(
      '/api/states-of-life/unknown/examination-catalog'
    )

    assert.equal(status, 404)
    assert.equal(body.detail, 'State of life unknown not found.')
  })
})

describe('Examination catalog API with a failed database lookup', () => {
  const api = useSeededApi(async ({ pglite }) => {
    await pglite.exec(
      'ALTER TABLE state_of_life_examinations RENAME TO unavailable_examinations'
    )
  })

  it('returns a server error when the examination lookup fails', async () => {
    const { status, contentType, body } = await api.get(
      '/api/states-of-life/married/examination-catalog'
    )

    assert.equal(status, 500)
    assert.match(contentType ?? '', /^application\/problem\+json\b/)
    assert.deepEqual(body, {
      title: 'Internal Server Error',
      status: 500,
      detail: 'Something went wrong.'
    })
  })
})
