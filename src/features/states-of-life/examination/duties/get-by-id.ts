import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { PositiveInt32 } from '#shared/schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { StateOfLifeSchema } from '../../state-of-life.ts'
import { type Duty, DutySchema } from './duty.ts'

export const getDutyByIdRoute: FastifyPluginAsyncTypebox<ApiOptions> = async (
  app,
  opts
) => {
  app.get(
    '/:dutyId',
    {
      schema: {
        description:
          'Returns the Duty with the given id from the examination for the given State of life.',
        tags: ['states-of-life'],
        summary: 'Get a Duty',
        params: Type.Object({
          key: Type.Index(StateOfLifeSchema, ['key']),
          dutyId: PositiveInt32
        }),
        response: {
          200: {
            description: 'The requested Duty',
            content: {
              'application/json': {
                schema: makeSuccessSchema(DutySchema)
              }
            }
          },
          400: {
            description: 'Invalid State of life duty ID',
            content: { 'application/problem+json': { schema: BadRequest } }
          },
          404: {
            description: 'State of life duty not found',
            content: { 'application/problem+json': { schema: NotFound } }
          }
        }
      }
    },
    async request =>
      opts.responses.success(
        await opts.getDutyByIdService.getByStateOfLifeKeyAndId(
          request.params.key,
          request.params.dutyId
        )
      )
  )
}

interface GetDutyByIdDao {
  getByStateOfLifeKeyAndId(key: string, id: number): Promise<Duty | undefined>
}

export function createGetDutyByIdApi(dao: GetDutyByIdDao) {
  return {
    async getByStateOfLifeKeyAndId(key: string, id: number) {
      const duty = await dao.getByStateOfLifeKeyAndId(key, id)

      if (!duty) {
        throw new AppError('NOT_FOUND', `Duty ${id} not found.`)
      }

      return duty
    }
  }
}

export type GetDutyByIdApi = ReturnType<typeof createGetDutyByIdApi>

export function createGetDutyByIdDao(db: Conn) {
  return {
    getByStateOfLifeKeyAndId(key: string, id: number) {
      return db
        .selectFrom('stateOfLifeExaminationDuties')
        .innerJoin(
          'stateOfLifeExaminations',
          'stateOfLifeExaminations.id',
          'stateOfLifeExaminationDuties.stateOfLifeExaminationId'
        )
        .selectAll('stateOfLifeExaminationDuties')
        .where('stateOfLifeExaminations.stateOfLifeKey', '=', key)
        .where('stateOfLifeExaminationDuties.id', '=', id)
        .executeTakeFirst()
    }
  } satisfies GetDutyByIdDao
}
