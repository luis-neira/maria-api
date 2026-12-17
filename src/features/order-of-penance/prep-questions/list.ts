import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'

const PrepQuestionSchema = Type.Object({
  id: Type.Integer({ minimum: 1 }),
  displayOrder: Type.Integer({ minimum: 1 }),
  text: Type.String()
})

type PrepQuestion = Type.Static<typeof PrepQuestionSchema>

export const prepQuestionsRoutes: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the Prep questions that open the Order of Penance form.',
        tags: ['order-of-penance'],
        summary: 'Get all Prep questions',
        response: {
          200: {
            description: 'List of all Prep questions',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(PrepQuestionSchema))
              }
            }
          }
        }
      }
    },
    async () => opts.responses.success(await opts.prepQuestionsService.list())
  )
}

interface PrepQuestionsDao {
  list(): Promise<PrepQuestion[]>
}

export function createPrepQuestionsApi(dao: PrepQuestionsDao) {
  return { list: () => dao.list() }
}

export type PrepQuestionsApi = ReturnType<typeof createPrepQuestionsApi>

export function createPrepQuestionsDao(db: Conn) {
  return {
    list() {
      return db
        .selectFrom('orderOfPenancePrepQuestions')
        .select(['id', 'displayOrder', 'text'])
        .orderBy('displayOrder')
        .execute()
    }
  } satisfies PrepQuestionsDao
}
