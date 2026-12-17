import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { StateOfLifeSchema } from '../state-of-life.ts'

const StateOfLifeExaminationSchema = Type.Object({
  id: Type.Integer(),
  stateOfLifeKey: Type.Index(StateOfLifeSchema, ['key']),
  title: Type.String()
})

type StateOfLifeExamination = Type.Static<typeof StateOfLifeExaminationSchema>

export const getStateOfLifeExaminationRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the State of life examination for the given State of life.',
        tags: ['states-of-life'],
        summary: 'Get the examination of a State of life',
        params: Type.Pick(StateOfLifeSchema, ['key']),
        response: {
          200: {
            description: 'The State of life examination',
            content: {
              'application/json': {
                schema: makeSuccessSchema(StateOfLifeExaminationSchema)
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
        await opts.getStateOfLifeExaminationService.getByStateOfLifeKey(
          request.params.key
        )
      )
  )
}

interface GetStateOfLifeExaminationDao {
  getByStateOfLifeKey(key: string): Promise<StateOfLifeExamination | undefined>
}

export function createGetStateOfLifeExaminationApi(
  dao: GetStateOfLifeExaminationDao
) {
  return {
    async getByStateOfLifeKey(key: string) {
      const examination = await dao.getByStateOfLifeKey(key)

      if (!examination) {
        throw new AppError(
          'NOT_FOUND',
          `State of life examination ${key} not found.`
        )
      }

      return examination
    }
  }
}

export type GetStateOfLifeExaminationApi = ReturnType<
  typeof createGetStateOfLifeExaminationApi
>

export function createGetStateOfLifeExaminationDao(db: Conn) {
  return {
    getByStateOfLifeKey: (key: string) =>
      db
        .selectFrom('stateOfLifeExaminations')
        .select(['id', 'stateOfLifeKey', 'title'])
        .where('stateOfLifeKey', '=', key)
        .executeTakeFirst()
  } satisfies GetStateOfLifeExaminationDao
}
