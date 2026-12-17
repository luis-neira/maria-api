import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import {
  type SocialTeachingTheme,
  SocialTeachingThemeSchema
} from './social-teaching-theme.ts'

export const getSocialTeachingThemeByIdRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/:id',
    {
      schema: {
        description: 'Returns the Social Teaching theme with the given id.',
        tags: ['social-teaching-themes'],
        summary: 'Get a Social Teaching theme',
        params: Type.Pick(SocialTeachingThemeSchema, ['id']),
        response: {
          200: {
            description: 'The requested Social Teaching theme',
            content: {
              'application/json': {
                schema: makeSuccessSchema(SocialTeachingThemeSchema)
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
        await opts.getSocialTeachingThemeByIdService.getById(request.params.id)
      )
  )
}

interface GetSocialTeachingThemeByIdDao {
  findById(id: number): Promise<SocialTeachingTheme | undefined>
}

export function createGetSocialTeachingThemeByIdApi(
  dao: GetSocialTeachingThemeByIdDao
) {
  return {
    async getById(id: number) {
      const theme = await dao.findById(id)

      if (!theme) {
        throw new AppError(
          'NOT_FOUND',
          `Social Teaching theme ${id} not found.`
        )
      }

      return theme
    }
  }
}

export type GetSocialTeachingThemeByIdApi = ReturnType<
  typeof createGetSocialTeachingThemeByIdApi
>

export function createGetSocialTeachingThemeByIdDao(db: Conn) {
  return {
    async findById(id: number) {
      return db
        .selectFrom('socialTeachingThemes')
        .select(['id', 'title', 'displayOrder'])
        .where('id', '=', id)
        .executeTakeFirst()
    }
  } satisfies GetSocialTeachingThemeByIdDao
}
