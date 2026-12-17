import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import type {
  FastifyError,
  FastifyInstance,
  FastifyReply,
  FastifyRequest
} from 'fastify'

import { AppError } from '#shared/errors.ts'
import { errorHandler, notFoundHandler } from '#src/app-handlers.ts'

type Sent = {
  status?: number
  type?: string
  body?: unknown
  headers: Record<string, string>
}

// Records what the handler writes; the chainable methods mirror FastifyReply's.
function fakeReply() {
  const sent: Sent = { headers: {} }
  const reply = {
    code(status: number) {
      sent.status = status

      return reply
    },
    type(type: string) {
      sent.type = type

      return reply
    },
    header(name: string, value: string) {
      sent.headers[name] = value

      return reply
    },
    headers(headers: Record<string, string>) {
      Object.assign(sent.headers, headers)

      return reply
    },
    send(body: unknown) {
      sent.body = body

      return reply
    }
  }

  return { reply: reply as unknown as FastifyReply, sent }
}

function fakeRequest(overrides: Record<string, unknown> = {}) {
  const logged: { obj: unknown; msg: string }[] = []
  const request = {
    method: 'GET',
    url: '/x',
    log: {
      error(obj: unknown, msg: string) {
        logged.push({ obj, msg })
      }
    },
    ...overrides
  }

  return { request: request as unknown as FastifyRequest, logged }
}

function fastifyError(props: Record<string, unknown>) {
  return Object.assign(new Error('boom'), props) as unknown as FastifyError
}

describe('errorHandler', () => {
  for (const [code, status, title] of [
    ['BAD_REQUEST', 400, 'Bad Request'],
    ['VALIDATION_ERROR', 400, 'Bad Request'],
    ['NOT_FOUND', 404, 'Not Found'],
    ['CONFLICT', 409, 'Conflict']
  ] as const) {
    it(`maps an AppError with code ${code} to a ${status} problem`, () => {
      const { reply, sent } = fakeReply()
      const { request } = fakeRequest()

      errorHandler(
        new AppError(code, 'details here') as unknown as FastifyError,
        request,
        reply
      )

      assert.equal(sent.status, status)
      assert.equal(sent.type, 'application/problem+json; charset=utf-8')
      assert.deepEqual(sent.body, { title, status, detail: 'details here' })
    })
  }

  it('keeps the status and message of a Fastify 4xx error', () => {
    const { reply, sent } = fakeReply()
    const { request } = fakeRequest()

    errorHandler(fastifyError({ statusCode: 413 }), request, reply)

    assert.equal(sent.status, 413)
    assert.deepEqual(sent.body, {
      title: 'Payload Too Large',
      status: 413,
      detail: 'boom'
    })
  })

  it('reads status when an error has no statusCode', () => {
    const { reply, sent } = fakeReply()
    const { request } = fakeRequest()

    errorHandler(fastifyError({ status: 429 }), request, reply)

    assert.equal(sent.status, 429)
  })

  it('copies the headers of a 4xx error onto the response', () => {
    const { reply, sent } = fakeReply()
    const { request } = fakeRequest()

    errorHandler(
      fastifyError({ statusCode: 429, headers: { 'retry-after': '5' } }),
      request,
      reply
    )

    assert.equal(sent.headers['retry-after'], '5')
  })

  it('hides the message and logs the error for a 5xx error', () => {
    const { reply, sent } = fakeReply()
    const { request, logged } = fakeRequest()
    const error = fastifyError({ statusCode: 503 })

    errorHandler(error, request, reply)

    assert.equal(sent.status, 503)
    assert.deepEqual(sent.body, {
      title: 'Service Unavailable',
      status: 503,
      detail: 'Something went wrong.'
    })
    assert.deepEqual(logged, [{ obj: { err: error }, msg: 'unhandled error' }])
  })

  it('treats an error without any status as a 500', () => {
    const { reply, sent } = fakeReply()
    const { request } = fakeRequest()

    errorHandler(fastifyError({}), request, reply)

    assert.equal(sent.status, 500)
  })

  it('treats a non-error status such as 302 as a 500', () => {
    const { reply, sent } = fakeReply()
    const { request } = fakeRequest()

    errorHandler(fastifyError({ statusCode: 302 }), request, reply)

    assert.equal(sent.status, 500)
  })

  it('falls back to a generic title for a 4xx status without a phrase', () => {
    const { reply, sent } = fakeReply()
    const { request } = fakeRequest()

    errorHandler(fastifyError({ statusCode: 499 }), request, reply)

    assert.deepEqual(sent.body, {
      title: 'Client Error',
      status: 499,
      detail: 'boom'
    })
  })
})

describe('notFoundHandler', () => {
  function appWithRoutes(routes: string[]) {
    return {
      findRoute({ method, url }: { method: string; url: string }) {
        return routes.includes(`${method} ${url}`) ? {} : null
      }
    } as unknown as FastifyInstance
  }

  it('answers 404 for a path no route serves', () => {
    const { reply, sent } = fakeReply()
    const { request } = fakeRequest({ method: 'GET', url: '/nope' })

    notFoundHandler(appWithRoutes([]))(request, reply)

    assert.equal(sent.status, 404)
    assert.deepEqual(sent.body, {
      title: 'Not Found',
      status: 404,
      detail: 'Route GET:/nope not found'
    })
  })

  it('answers 405 with Allow: GET when only GET exists for the path', () => {
    const { reply, sent } = fakeReply()
    const { request } = fakeRequest({ method: 'POST', url: '/things' })

    notFoundHandler(appWithRoutes(['GET /things']))(request, reply)

    assert.equal(sent.status, 405)
    assert.equal(sent.headers.Allow, 'GET')
    assert.deepEqual(sent.body, {
      title: 'Method Not Allowed',
      status: 405,
      detail: 'Method POST is not allowed for this path.'
    })
  })

  it('answers 405 with Allow: GET, HEAD when HEAD exists too', () => {
    const { reply, sent } = fakeReply()
    const { request } = fakeRequest({ method: 'DELETE', url: '/things' })

    notFoundHandler(appWithRoutes(['GET /things', 'HEAD /things']))(
      request,
      reply
    )

    assert.equal(sent.headers.Allow, 'GET, HEAD')
  })
})
