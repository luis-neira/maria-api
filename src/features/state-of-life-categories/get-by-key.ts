import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import {
  type StateOfLifeCategory,
  StateOfLifeCategorySchema
} from './state-of-life-category.ts'

export const getStateOfLifeCategoryByKeyRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/:key',
    {
      schema: {
        description: 'Returns the State of life category with the given key.',
        tags: ['state-of-life-categories'],
        summary: 'Get a State of life category',
        params: Type.Pick(StateOfLifeCategorySchema, ['key']),
        response: {
          200: {
            description: 'The requested State of life category',
            content: {
              'application/json': {
                schema: makeSuccessSchema(StateOfLifeCategorySchema)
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
        await opts.getStateOfLifeCategoryByKeyService.getByKey(
          request.params.key
        )
      )
  )
}

interface GetStateOfLifeCategoryByKeyDao {
  findByKey(key: string): Promise<StateOfLifeCategory | undefined>
}

export function createGetStateOfLifeCategoryByKeyApi(
  dao: GetStateOfLifeCategoryByKeyDao
) {
  return {
    async getByKey(key: string) {
      const category = await dao.findByKey(key)

      if (!category) {
        throw new AppError(
          'NOT_FOUND',
          `State of life category ${key} not found.`
        )
      }

      return category
    }
  }
}

export type GetStateOfLifeCategoryByKeyApi = ReturnType<
  typeof createGetStateOfLifeCategoryByKeyApi
>

export function createGetStateOfLifeCategoryByKeyDao(db: Conn) {
  return {
    findByKey: (key: string) =>
      db
        .selectFrom('stateOfLifeCategories')
        .selectAll()
        .where('key', '=', key)
        .executeTakeFirst()
  } satisfies GetStateOfLifeCategoryByKeyDao
}
