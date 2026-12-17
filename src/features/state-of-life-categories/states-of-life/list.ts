import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import {
  type StateOfLife,
  StateOfLifeSchema
} from '../../states-of-life/state-of-life.ts'
import { StateOfLifeCategorySchema } from '../state-of-life-category.ts'

export const listCategoryStatesOfLifeRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the States of life that belong to the given State of life category.',
        tags: ['state-of-life-categories'],
        summary: 'Get the States of life in a State of life category',
        params: Type.Pick(StateOfLifeCategorySchema, ['key']),
        response: {
          200: {
            description: 'List of States of life in the State of life category',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(StateOfLifeSchema))
              }
            }
          },
          404: {
            description: 'State of life category not found',
            content: { 'application/problem+json': { schema: NotFound } }
          }
        }
      }
    },
    async request =>
      opts.responses.success(
        await opts.categoryStatesOfLifeService.listByCategoryKey(
          request.params.key
        )
      )
  )
}

interface CategoryStatesOfLifeDao {
  listByCategoryKey(key: string): Promise<StateOfLife[] | undefined>
}

export function createCategoryStatesOfLifeApi(dao: CategoryStatesOfLifeDao) {
  return {
    async listByCategoryKey(key: string) {
      const statesOfLife = await dao.listByCategoryKey(key)

      if (!statesOfLife) {
        throw new AppError(
          'NOT_FOUND',
          `State of life category ${key} not found.`
        )
      }

      return statesOfLife
    }
  }
}

export type CategoryStatesOfLifeApi = ReturnType<
  typeof createCategoryStatesOfLifeApi
>

export function createCategoryStatesOfLifeDao(db: Conn) {
  return {
    async listByCategoryKey(key: string) {
      const query = db
        .selectFrom('stateOfLifeCategories')
        .select(eb =>
          jsonArrayFrom(
            eb
              .selectFrom('statesOfLife')
              .select(['key', 'stateOfLifeCategoryKey', 'title'])
              .whereRef(
                'stateOfLifeCategoryKey',
                '=',
                'stateOfLifeCategories.key'
              )
              .orderBy('title')
          ).as('statesOfLife')
        )
        .where('key', '=', key)

      const category = await query.executeTakeFirst()

      return category?.statesOfLife
    }
  } satisfies CategoryStatesOfLifeDao
}
