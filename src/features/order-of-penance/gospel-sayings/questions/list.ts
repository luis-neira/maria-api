import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { PositiveInt32 } from '#shared/schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'

const GospelSayingQuestionSchema = Type.Object({
  id: Type.Integer(),
  orderOfPenanceGospelSayingId: PositiveInt32,
  displayOrder: Type.Integer(),
  text: Type.String()
})

type GospelSayingQuestion = Type.Static<typeof GospelSayingQuestionSchema>

export const gospelSayingQuestionsRoutes: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the Examination questions grouped under the given Gospel saying.',
        tags: ['order-of-penance'],
        summary: 'Get the Examination questions of a Gospel saying',
        params: Type.Pick(GospelSayingQuestionSchema, [
          'orderOfPenanceGospelSayingId'
        ]),
        response: {
          200: {
            description: 'List of Examination questions for the Gospel saying',
            content: {
              'application/json': {
                schema: makeSuccessSchema(
                  Type.Array(GospelSayingQuestionSchema)
                )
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
        await opts.gospelSayingQuestionsService.listByGospelSayingId(
          request.params.orderOfPenanceGospelSayingId
        )
      )
  )
}

interface GospelSayingQuestionsDao {
  findByGospelSayingId(id: number): Promise<GospelSayingQuestion[] | undefined>
}

export function createGospelSayingQuestionsApi(dao: GospelSayingQuestionsDao) {
  return {
    async listByGospelSayingId(id: number) {
      const questions = await dao.findByGospelSayingId(id)

      if (!questions) {
        throw new AppError('NOT_FOUND', `Gospel saying ${id} not found.`)
      }

      return questions
    }
  }
}

export type GospelSayingQuestionsApi = ReturnType<
  typeof createGospelSayingQuestionsApi
>

export function createGospelSayingQuestionsDao(db: Conn) {
  return {
    async findByGospelSayingId(id: number) {
      const saying = await db
        .selectFrom('orderOfPenanceGospelSayings')
        .select(eb =>
          jsonArrayFrom(
            eb
              .selectFrom('orderOfPenanceQuestions')
              .select([
                'id',
                'orderOfPenanceGospelSayingId',
                'displayOrder',
                'text'
              ])
              .whereRef(
                'orderOfPenanceGospelSayingId',
                '=',
                'orderOfPenanceGospelSayings.id'
              )
              .orderBy('displayOrder')
          ).as('questions')
        )
        .where('id', '=', id)
        .executeTakeFirst()

      return saying?.questions
    }
  } satisfies GospelSayingQuestionsDao
}
