import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import Fastify from 'fastify'

import { AppError } from '#shared/errors.ts'
import { successResponse } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { errorHandler } from '#src/app-handlers.ts'
import commandmentsRoutes from '#src/features/commandments/commandments-routes.ts'

describe('Commandment response serialization', () => {
  it('omits fields outside the success schema from a service result', async t => {
    const app = Fastify()
    t.after(() => app.close())
    app.register(commandmentsRoutes, {
      responses: { success: successResponse },
      getCommandmentByNumberService: {
        getByNumber: async () => ({
          number: 7,
          text: 'You shall not steal',
          extra: 'hidden'
        })
      }
    } as unknown as ApiOptions)

    const response = await app.inject({ url: '/7' })

    assert.equal(response.statusCode, 200)
    assert.equal(
      response.headers['content-type'],
      'application/json; charset=utf-8'
    )
    assert.deepEqual(response.json(), {
      data: { number: 7, text: 'You shall not steal' }
    })
  })

  it('omits fields outside the documented problem schema', async t => {
    const app = Fastify()
    t.after(() => app.close())
    app.setErrorHandler(errorHandler)
    app.addHook('preSerialization', async (_request, _reply, payload) => ({
      ...(payload as object),
      extra: 'hidden'
    }))
    app.register(commandmentsRoutes, {
      responses: { success: successResponse },
      getCommandmentByNumberService: {
        getByNumber: async () => {
          throw new AppError('NOT_FOUND', 'Commandment 11 not found.')
        }
      }
    } as unknown as ApiOptions)

    const response = await app.inject({ url: '/11' })

    assert.equal(response.statusCode, 404)
    assert.equal(
      response.headers['content-type'],
      'application/problem+json; charset=utf-8'
    )
    assert.deepEqual(response.json(), {
      title: 'Not Found',
      status: 404,
      detail: 'Commandment 11 not found.'
    })
  })
})
