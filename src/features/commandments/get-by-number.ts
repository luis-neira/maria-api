import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { PositiveInt32 } from '#shared/schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { type Commandment, CommandmentSchema } from './commandment.ts'

export const getCommandmentByNumberRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/:number',
    {
      schema: {
        description: 'Returns the Commandment with the given number.',
        tags: ['commandments'],
        summary: 'Get a Commandment',
        params: Type.Object({ number: PositiveInt32 }),
        response: {
          200: {
            description: 'The requested Commandment',
            content: {
              'application/json': {
                schema: makeSuccessSchema(CommandmentSchema)
              }
            }
          },
          400: {
            description: 'Invalid Commandment number',
            content: { 'application/problem+json': { schema: BadRequest } }
          },
          404: {
            description: 'Commandment not found',
            content: { 'application/problem+json': { schema: NotFound } }
          }
        }
      }
    },
    async request =>
      opts.responses.success(
        await opts.getCommandmentByNumberService.getByNumber(
          request.params.number
        )
      )
  )
}

interface GetCommandmentByNumberDao {
  findByCommandmentNumber(number: number): Promise<Commandment | undefined>
}

export function createGetCommandmentByNumberApi(
  dao: GetCommandmentByNumberDao
) {
  return {
    async getByNumber(number: number) {
      const commandment = await dao.findByCommandmentNumber(number)

      if (!commandment) {
        throw new AppError('NOT_FOUND', `Commandment ${number} not found.`)
      }

      return commandment
    }
  }
}

export type GetCommandmentByNumberApi = ReturnType<
  typeof createGetCommandmentByNumberApi
>

export function createGetCommandmentByNumberDao(db: Conn) {
  return {
    async findByCommandmentNumber(number: number) {
      return db
        .selectFrom('commandments')
        .select(['number', 'text'])
        .where('number', '=', number)
        .executeTakeFirst()
    }
  } satisfies GetCommandmentByNumberDao
}
