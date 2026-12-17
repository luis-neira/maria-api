import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { PositiveInt32 } from '#shared/schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { StateOfLifeSchema } from '../../../state-of-life.ts'

const DutyQuestionSchema = Type.Object({
  id: Type.Integer(),
  stateOfLifeExaminationDutyId: Type.Integer(),
  displayOrder: Type.Integer(),
  text: Type.String()
})

type DutyQuestion = Type.Static<typeof DutyQuestionSchema>

export const listDutyQuestionsRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the ordered Examination questions under the given Duty of a State of life examination.',
        tags: ['states-of-life'],
        summary: 'Get the Examination questions of a Duty',
        params: Type.Object({
          key: Type.Index(StateOfLifeSchema, ['key']),
          dutyId: PositiveInt32
        }),
        response: {
          200: {
            description: 'List of Examination questions for the Duty',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(DutyQuestionSchema))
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
        await opts.dutyQuestionsService.listByStateOfLifeKeyAndDutyId(
          request.params.key,
          request.params.dutyId
        )
      )
  )
}

interface DutyQuestionsDao {
  listByStateOfLifeKeyAndDutyId(
    key: string,
    id: number
  ): Promise<DutyQuestion[] | undefined>
}

export function createDutyQuestionsApi(dao: DutyQuestionsDao) {
  return {
    async listByStateOfLifeKeyAndDutyId(key: string, id: number) {
      const questions = await dao.listByStateOfLifeKeyAndDutyId(key, id)

      if (!questions) {
        throw new AppError('NOT_FOUND', `Duty ${id} not found.`)
      }

      return questions
    }
  }
}

export type DutyQuestionsApi = ReturnType<typeof createDutyQuestionsApi>

export function createDutyQuestionsDao(db: Conn) {
  return {
    async listByStateOfLifeKeyAndDutyId(key: string, id: number) {
      const duty = await db
        .selectFrom('stateOfLifeExaminationDuties')
        .innerJoin(
          'stateOfLifeExaminations',
          'stateOfLifeExaminations.id',
          'stateOfLifeExaminationDuties.stateOfLifeExaminationId'
        )
        .select(eb =>
          jsonArrayFrom(
            eb
              .selectFrom('stateOfLifeExaminationQuestions')
              .selectAll()
              .whereRef(
                'stateOfLifeExaminationDutyId',
                '=',
                'stateOfLifeExaminationDuties.id'
              )
              .orderBy('displayOrder')
          ).as('questions')
        )
        .where('stateOfLifeExaminations.stateOfLifeKey', '=', key)
        .where('stateOfLifeExaminationDuties.id', '=', id)
        .executeTakeFirst()

      return duty?.questions
    }
  } satisfies DutyQuestionsDao
}
