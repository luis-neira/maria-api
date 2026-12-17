import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { type StateOfLife, StateOfLifeSchema } from './state-of-life.ts'

export const listStatesOfLifeRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description: 'Returns the full list of States of life.',
        tags: ['states-of-life'],
        summary: 'Get all States of life',
        response: {
          200: {
            description: 'List of all States of life',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(StateOfLifeSchema))
              }
            }
          }
        }
      }
    },
    async () =>
      opts.responses.success(await opts.listStatesOfLifeService.list())
  )
}

interface ListStatesOfLifeDao {
  list(): Promise<StateOfLife[]>
}

export function createListStatesOfLifeApi(dao: ListStatesOfLifeDao) {
  return {
    async list() {
      return dao.list()
    }
  }
}

export type ListStatesOfLifeApi = ReturnType<typeof createListStatesOfLifeApi>

export function createListStatesOfLifeDao(db: Conn) {
  return {
    list: () =>
      db
        .selectFrom('statesOfLife')
        .select([
          'statesOfLife.key',
          'statesOfLife.stateOfLifeCategoryKey',
          'statesOfLife.title'
        ])
        .orderBy('statesOfLife.title')
        .execute()
  } satisfies ListStatesOfLifeDao
}
