import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { SocialTeachingThemeSchema } from '../social-teaching-theme.ts'

const SocialTeachingThemeQuestionSchema = Type.Object({
  id: Type.Integer(),
  socialTeachingThemeId: Type.Index(SocialTeachingThemeSchema, ['id']),
  displayOrder: Type.Integer(),
  text: Type.String()
})

type SocialTeachingThemeQuestion = Type.Static<
  typeof SocialTeachingThemeQuestionSchema
>

export const socialTeachingThemeQuestionsRoutes: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the Examination questions that belong to the given Social Teaching theme.',
        tags: ['social-teaching-themes'],
        summary: 'Get the Examination questions of a Social Teaching theme',
        params: Type.Pick(SocialTeachingThemeQuestionSchema, [
          'socialTeachingThemeId'
        ]),
        response: {
          200: {
            description:
              'List of Examination questions for the Social Teaching theme',
            content: {
              'application/json': {
                schema: makeSuccessSchema(
                  Type.Array(SocialTeachingThemeQuestionSchema)
                )
              }
            }
          },
          400: {
            description: 'Invalid Social Teaching theme ID',
            content: { 'application/problem+json': { schema: BadRequest } }
          },
          404: {
            description: 'Social Teaching theme not found',
            content: { 'application/problem+json': { schema: NotFound } }
          }
        }
      }
    },
    async request =>
      opts.responses.success(
        await opts.socialTeachingThemeQuestionsService.listByThemeId(
          request.params.socialTeachingThemeId
        )
      )
  )
}

interface SocialTeachingThemeQuestionsDao {
  findByThemeId(id: number): Promise<SocialTeachingThemeQuestion[] | undefined>
}

export function createSocialTeachingThemeQuestionsApi(
  dao: SocialTeachingThemeQuestionsDao
) {
  return {
    async listByThemeId(id: number) {
      const questions = await dao.findByThemeId(id)

      if (questions === undefined) {
        throw new AppError(
          'NOT_FOUND',
          `Social Teaching theme ${id} not found.`
        )
      }

      return questions
    }
  }
}

export type SocialTeachingThemeQuestionsApi = ReturnType<
  typeof createSocialTeachingThemeQuestionsApi
>

export function createSocialTeachingThemeQuestionsDao(db: Conn) {
  return {
    async findByThemeId(id: number) {
      const theme = await db
        .selectFrom('socialTeachingThemes')
        .select(eb =>
          jsonArrayFrom(
            eb
              .selectFrom('socialTeachingQuestions')
              .select(['id', 'socialTeachingThemeId', 'displayOrder', 'text'])
              .whereRef('socialTeachingThemeId', '=', 'socialTeachingThemes.id')
              .orderBy('displayOrder')
          ).as('questions')
        )
        .where('id', '=', id)
        .executeTakeFirst()

      return theme?.questions
    }
  } satisfies SocialTeachingThemeQuestionsDao
}
