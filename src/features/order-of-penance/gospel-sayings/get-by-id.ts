import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { type GospelSaying, GospelSayingSchema } from './gospel-saying.ts'

export const getGospelSayingByIdRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/:id',
    {
      schema: {
        description: 'Returns the Gospel saying with the given id.',
        tags: ['order-of-penance'],
        summary: 'Get a Gospel saying',
        params: Type.Pick(GospelSayingSchema, ['id']),
        response: {
          200: {
            description: 'The requested Gospel saying',
            content: {
              'application/json': {
                schema: makeSuccessSchema(GospelSayingSchema)
              }
            }
          },
          400: {
            description: 'Invalid Gospel saying ID',
            content: { 'application/problem+json': { schema: BadRequest } }
          },
          404: {
            description: 'Gospel saying not found',
            content: { 'application/problem+json': { schema: NotFound } }
          }
        }
      }
    },
    async request =>
      opts.responses.success(
        await opts.getGospelSayingByIdService.getById(request.params.id)
      )
  )
}

interface GetGospelSayingByIdDao {
  getById(id: number): Promise<GospelSaying | undefined>
}

export function createGetGospelSayingByIdApi(dao: GetGospelSayingByIdDao) {
  return {
    async getById(id: number) {
      const saying = await dao.getById(id)

      if (!saying) {
        throw new AppError('NOT_FOUND', `Gospel saying ${id} not found.`)
      }

      return saying
    }
  }
}

export type GetGospelSayingByIdApi = ReturnType<
  typeof createGetGospelSayingByIdApi
>

export function createGetGospelSayingByIdDao(db: Conn) {
  return {
    async getById(id: number) {
      return db
        .selectFrom('orderOfPenanceGospelSayings')
        .selectAll()
        .where('id', '=', id)
        .executeTakeFirst()
    }
  } satisfies GetGospelSayingByIdDao
}
