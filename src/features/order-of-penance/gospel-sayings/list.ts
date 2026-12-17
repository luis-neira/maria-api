import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { type GospelSaying, GospelSayingSchema } from './gospel-saying.ts'

export const listGospelSayingsRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the Gospel sayings that head the groups of Examination questions in the Order of Penance form.',
        tags: ['order-of-penance'],
        summary: 'Get all Gospel sayings',
        response: {
          200: {
            description: 'List of all Gospel sayings',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(GospelSayingSchema))
              }
            }
          }
        }
      }
    },
    async () =>
      opts.responses.success(await opts.listGospelSayingsService.list())
  )
}

interface ListGospelSayingsDao {
  list(): Promise<GospelSaying[]>
}

export function createListGospelSayingsApi(dao: ListGospelSayingsDao) {
  return {
    async list() {
      return dao.list()
    }
  }
}

export type ListGospelSayingsApi = ReturnType<typeof createListGospelSayingsApi>

export function createListGospelSayingsDao(db: Conn) {
  return {
    list() {
      return db
        .selectFrom('orderOfPenanceGospelSayings')
        .selectAll()
        .orderBy('displayOrder')
        .execute()
    }
  } satisfies ListGospelSayingsDao
}
