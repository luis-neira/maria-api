import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { type StateOfLife, StateOfLifeSchema } from './state-of-life.ts'

export const getStateOfLifeByKeyRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/:key',
    {
      schema: {
        description: 'Returns the State of life with the given key.',
        tags: ['states-of-life'],
        summary: 'Get a State of life',
        params: Type.Pick(StateOfLifeSchema, ['key']),
        response: {
          200: {
            description: 'The requested State of life',
            content: {
              'application/json': {
                schema: makeSuccessSchema(StateOfLifeSchema)
              }
            }
          },
          404: {
            description: 'State of life not found',
            content: { 'application/problem+json': { schema: NotFound } }
          }
        }
      }
    },
    async request =>
      opts.responses.success(
        await opts.getStateOfLifeByKeyService.getByKey(request.params.key)
      )
  )
}

interface GetStateOfLifeByKeyDao {
  getByKey(key: string): Promise<StateOfLife | undefined>
}

export function createGetStateOfLifeByKeyApi(dao: GetStateOfLifeByKeyDao) {
  return {
    async getByKey(key: string) {
      const stateOfLife = await dao.getByKey(key)

      if (!stateOfLife) {
        throw new AppError('NOT_FOUND', `State of life ${key} not found.`)
      }

      return stateOfLife
    }
  }
}

export type GetStateOfLifeByKeyApi = ReturnType<
  typeof createGetStateOfLifeByKeyApi
>

export function createGetStateOfLifeByKeyDao(db: Conn) {
  return {
    getByKey: (key: string) =>
      db
        .selectFrom('statesOfLife')
        .select([
          'statesOfLife.key',
          'statesOfLife.stateOfLifeCategoryKey',
          'statesOfLife.title'
        ])
        .where('statesOfLife.key', '=', key)
        .executeTakeFirst()
  } satisfies GetStateOfLifeByKeyDao
}
