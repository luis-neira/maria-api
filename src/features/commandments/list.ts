import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { type Commandment, CommandmentSchema } from './commandment.ts'

export const listCommandmentsRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description: 'Returns the full list of Commandments.',
        tags: ['commandments'],
        summary: 'Get all Commandments',
        response: {
          200: {
            description: 'List of all Commandments',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(CommandmentSchema))
              }
            }
          }
        }
      }
    },
    async () =>
      opts.responses.success(await opts.listCommandmentsService.list())
  )
}

interface ListCommandmentsDao {
  findAll(): Promise<Commandment[]>
}

export function createListCommandmentsApi(dao: ListCommandmentsDao) {
  return {
    list() {
      return dao.findAll()
    }
  }
}

export type ListCommandmentsApi = ReturnType<typeof createListCommandmentsApi>

export function createListCommandmentsDao(db: Conn) {
  return {
    async findAll() {
      return db
        .selectFrom('commandments')
        .select(['number', 'text'])
        .orderBy('number')
        .execute()
    }
  } satisfies ListCommandmentsDao
}
