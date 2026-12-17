import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { ChurchPreceptSchema } from '../church-precept.ts'

export const getChurchPreceptByIdRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/:id',
    {
      schema: {
        description: 'Returns the Church precept with the given id.',
        tags: ['church-precepts'],
        summary: 'Get a Church precept',
        params: Type.Pick(ChurchPreceptSchema, ['id']),
        response: {
          200: {
            description: 'The requested Church precept',
            content: {
              'application/json': {
                schema: makeSuccessSchema(ChurchPreceptSchema)
              }
            }
          },
          400: {
            description: 'Invalid Church precept ID',
            content: { 'application/problem+json': { schema: BadRequest } }
          },
          404: {
            description: 'Church precept not found',
            content: { 'application/problem+json': { schema: NotFound } }
          }
        }
      }
    },
    async request =>
      opts.responses.success(
        await opts.getChurchPreceptByIdService.getById(request.params.id)
      )
  )
}
