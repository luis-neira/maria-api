import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { useSeededApi } from '../../../../helpers/seeded-api.ts'

type Duty = { id: number; displayOrder: number; title: string }

describe('Get State of life examination Duty by ID API', () => {
  const api = useSeededApi()

  it('returns the requested Duty', async () => {
    const list = await api.get('/api/states-of-life/married/examination/duties')
    assert.equal(list.status, 200)
    const society: Duty | undefined = list.body.data.find(
      (duty: Duty) => duty.title === 'Responsibilities to society:'
    )
    assert.ok(society)

    const { status, body } = await api.get(
      `/api/states-of-life/married/examination/duties/${society.id}`
    )

    assert.equal(status, 200)
    assert.equal(body.data.id, society.id)
    assert.equal(body.data.title, 'Responsibilities to society:')
  })

  it('answers 404 for a Duty that does not exist', async () => {
    const { status } = await api.get(
      '/api/states-of-life/married/examination/duties/999'
    )

    assert.equal(status, 404)
  })

  it('rejects invalid Duty IDs', async () => {
    for (const id of ['abc', '2147483648']) {
      const { status } = await api.get(
        `/api/states-of-life/married/examination/duties/${id}`
      )

      assert.equal(status, 400, id)
    }
  })

  it('answers 404 for a Duty belonging to another State of life', async () => {
    const list = await api.get('/api/states-of-life/married/examination/duties')
    assert.equal(list.status, 200)
    const duty: Duty | undefined = list.body.data.find(
      (duty: Duty) => duty.title === 'Responsibilities to society:'
    )
    assert.ok(duty)
    const existing = await api.get(
      `/api/states-of-life/married/examination/duties/${duty.id}`
    )
    assert.equal(existing.status, 200)

    const other = await api.get(
      `/api/states-of-life/single/examination/duties/${duty.id}`
    )
    assert.equal(other.status, 404)
  })
})
