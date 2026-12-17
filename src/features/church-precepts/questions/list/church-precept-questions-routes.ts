import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { ChurchPreceptQuestionSchema } from './church-precept-question.ts'

export const churchPreceptQuestionsRoutes: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the Examination questions that belong to the given Church precept.',
        tags: ['church-precepts'],
        summary: 'Get the Examination questions of a Church precept',
        params: Type.Pick(ChurchPreceptQuestionSchema, ['churchPreceptId']),
        response: {
          200: {
            description: 'List of Examination questions for the Church precept',
            content: {
              'application/json': {
                schema: makeSuccessSchema(
                  Type.Array(ChurchPreceptQuestionSchema)
                )
              }
            }
          },
          400: {
            description: 'Invalid Church precept ID',
            content: { 'application/problem+json': { schema: BadRequest } }
          },
          404: {
            description: 'Church precept not found',
            content: { 'application/problem+json': { schema: NotFound } }
          }
        }
      }
    },
    async request =>
      opts.responses.success(
        await opts.churchPreceptQuestionsService.listByChurchPreceptId(
          request.params.churchPreceptId
        )
      )
  )
}
