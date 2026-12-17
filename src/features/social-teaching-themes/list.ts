import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import {
  type SocialTeachingTheme,
  SocialTeachingThemeSchema
} from './social-teaching-theme.ts'

export const listSocialTeachingThemesRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description: 'Returns the full list of Social Teaching themes.',
        tags: ['social-teaching-themes'],
        summary: 'Get all Social Teaching themes',
        response: {
          200: {
            description: 'List of all Social Teaching themes',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(SocialTeachingThemeSchema))
              }
            }
          }
        }
      }
    },
    async () =>
      opts.responses.success(await opts.listSocialTeachingThemesService.list())
  )
}

interface ListSocialTeachingThemesDao {
  findAll(): Promise<SocialTeachingTheme[]>
}

export function createListSocialTeachingThemesApi(
  dao: ListSocialTeachingThemesDao
) {
  return {
    list() {
      return dao.findAll()
    }
  }
}

export type ListSocialTeachingThemesApi = ReturnType<
  typeof createListSocialTeachingThemesApi
>

export function createListSocialTeachingThemesDao(db: Conn) {
  return {
    async findAll() {
      return db
        .selectFrom('socialTeachingThemes')
        .select(['id', 'title', 'displayOrder'])
        .orderBy('displayOrder')
        .execute()
    }
  } satisfies ListSocialTeachingThemesDao
}
