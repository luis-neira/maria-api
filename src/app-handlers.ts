import { STATUS_CODES } from 'node:http'

import type {
  FastifyError,
  FastifyInstance,
  FastifyReply,
  FastifyRequest
} from 'fastify'

import { AppError, type ErrorCode } from '#shared/errors.ts'

const statusByCode: Record<ErrorCode, number> = {
  // biome-ignore-start lint/style/useNamingConvention: Error codes
  BAD_REQUEST: 400,
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409
  // biome-ignore-end lint/style/useNamingConvention: Error codes
}

// RFC 9457 problem details. No type member: RFC 9457 then treats it as "about:blank", so the title is the HTTP status phrase.
function sendProblem(reply: FastifyReply, status: number, detail: string) {
  return reply
    .code(status)
    .type('application/problem+json; charset=utf-8')
    .send({
      title:
        STATUS_CODES[status] ??
        (status >= 500 ? 'Server Error' : 'Client Error'),
      status,
      detail
    })
}

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (error instanceof AppError) {
    return sendProblem(reply, statusByCode[error.code], error.message)
  }

  // Fastify's default handler reads statusCode, then status (http-errors and some libraries set only status)
  const { statusCode = (error as { status?: number }).status } = error

  const validStatus =
    typeof statusCode === 'number' &&
    Number.isInteger(statusCode) &&
    statusCode >= 400 &&
    statusCode <= 599

  // Copy headers only for valid error statuses supplied by trusted code.
  const { headers } = error as FastifyError & {
    headers?: Record<string, string>
  }

  if (validStatus && headers) {
    reply.headers(headers)
  }

  if (!validStatus || statusCode >= 500) {
    request.log.error({ err: error }, 'unhandled error')

    return sendProblem(
      reply,
      validStatus ? statusCode : 500,
      'Something went wrong.'
    )
  }

  return sendProblem(reply, statusCode, error.message)
}

// Same shape as Fastify's default 404 message, as a problem response
export function notFoundHandler(app: FastifyInstance) {
  return (request: FastifyRequest, reply: FastifyReply) => {
    if (app.findRoute({ method: 'GET', url: request.url })) {
      const allow = app.findRoute({ method: 'HEAD', url: request.url })
        ? 'GET, HEAD'
        : 'GET'
      reply.header('Allow', allow)

      return sendProblem(
        reply,
        405,
        `Method ${request.method} is not allowed for this path.`
      )
    }

    return sendProblem(
      reply,
      404,
      `Route ${request.method}:${request.url} not found`
    )
  }
}
