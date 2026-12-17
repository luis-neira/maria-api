import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { StateOfLifeSchema } from '../../state-of-life.ts'
import { type Duty, DutySchema } from './duty.ts'

export const listDutiesRoute: FastifyPluginAsyncTypebox<ApiOptions> = async (
  app,
  opts
) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the ordered Duties of the examination for the given State of life.',
        tags: ['states-of-life'],
        summary: 'Get the Duties of a State of life examination',
        params: Type.Pick(StateOfLifeSchema, ['key']),
        response: {
          200: {
            description: 'List of Duties in the State of life examination',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(DutySchema))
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
        await opts.listDutiesService.listByStateOfLifeKey(request.params.key)
      )
  )
}

interface ListDutiesDao {
  listByStateOfLifeKey(key: string): Promise<Duty[] | undefined>
}

export function createListDutiesApi(dao: ListDutiesDao) {
  return {
    async listByStateOfLifeKey(key: string) {
      const duties = await dao.listByStateOfLifeKey(key)

      if (!duties) {
        throw new AppError(
          'NOT_FOUND',
          `State of life examination ${key} not found.`
        )
      }

      return duties
    }
  }
}

export type ListDutiesApi = ReturnType<typeof createListDutiesApi>

export function createListDutiesDao(db: Conn) {
  return {
    async listByStateOfLifeKey(key: string) {
      const examination = await db
        .selectFrom('stateOfLifeExaminations')
        .select(eb =>
          jsonArrayFrom(
            eb
              .selectFrom('stateOfLifeExaminationDuties')
              .selectAll()
              .whereRef(
                'stateOfLifeExaminationId',
                '=',
                'stateOfLifeExaminations.id'
              )
              .orderBy('displayOrder')
          ).as('duties')
        )
        .where('stateOfLifeKey', '=', key)
        .executeTakeFirst()

      return examination?.duties
    }
  } satisfies ListDutiesDao
}
