import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { ChurchPreceptSchema } from '../church-precept.ts'

export const listChurchPreceptsRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description: 'Returns the full list of Church precepts.',
        tags: ['church-precepts'],
        summary: 'Get all Church precepts',
        response: {
          200: {
            description: 'List of all Church precepts',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(ChurchPreceptSchema))
              }
            }
          }
        }
      }
    },
    async () =>
      opts.responses.success(await opts.listChurchPreceptsService.list())
  )
}
