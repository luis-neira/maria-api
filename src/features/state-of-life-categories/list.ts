import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import {
  type StateOfLifeCategory,
  StateOfLifeCategorySchema
} from './state-of-life-category.ts'

export const listStateOfLifeCategoriesRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description: 'Returns the full list of State of life categories.',
        tags: ['state-of-life-categories'],
        summary: 'Get all State of life categories',
        response: {
          200: {
            description: 'List of all State of life categories',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(StateOfLifeCategorySchema))
              }
            }
          }
        }
      }
    },
    async () =>
      opts.responses.success(await opts.listStateOfLifeCategoriesService.list())
  )
}

interface ListStateOfLifeCategoriesDao {
  findAll(): Promise<StateOfLifeCategory[]>
}

export function createListStateOfLifeCategoriesApi(
  dao: ListStateOfLifeCategoriesDao
) {
  return {
    async list() {
      return dao.findAll()
    }
  }
}

export type ListStateOfLifeCategoriesApi = ReturnType<
  typeof createListStateOfLifeCategoriesApi
>

export function createListStateOfLifeCategoriesDao(db: Conn) {
  return {
    findAll: () =>
      db
        .selectFrom('stateOfLifeCategories')
        .selectAll()
        .orderBy('title')
        .execute()
  } satisfies ListStateOfLifeCategoriesDao
}
