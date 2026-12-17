import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { NotFound } from '#shared/problem-schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { StateOfLifeSchema } from '../state-of-life.ts'

const ExaminationCatalogEntrySchema = Type.Object({
  title: Type.String(),
  resourceType: Type.Union([
    Type.Literal('commandments'),
    Type.Literal('church-precepts'),
    Type.Literal('order-of-penance'),
    Type.Literal('social-teaching-themes'),
    Type.Literal('state-of-life-examination')
  ]),
  path: Type.String()
})

type ExaminationCatalogEntry = Omit<
  Type.Static<typeof ExaminationCatalogEntrySchema>,
  'path'
>

const generalResourcePaths = {
  commandments: '/api/commandments',
  'church-precepts': '/api/church-precepts',
  'order-of-penance': '/api/order-of-penance',
  'social-teaching-themes': '/api/social-teaching-themes'
} satisfies Record<
  Exclude<ExaminationCatalogEntry['resourceType'], 'state-of-life-examination'>,
  string
>

export const listExaminationCatalogRoute: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the general examinations in order, followed by the examination for the given State of life if available.',
        tags: ['states-of-life'],
        summary: 'List eligible examinations',
        params: Type.Pick(StateOfLifeSchema, ['key']),
        response: {
          200: {
            description: 'The ordered examination catalog',
            content: {
              'application/json': {
                schema: makeSuccessSchema(
                  Type.Array(ExaminationCatalogEntrySchema)
                )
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
    async request => {
      const { key } = request.params
      const catalog = await opts.listExaminationCatalogService.list(key)

      return opts.responses.success(
        catalog.map(entry => ({
          ...entry,
          path:
            entry.resourceType === 'state-of-life-examination'
              ? `/api/states-of-life/${encodeURIComponent(key)}/examination`
              : generalResourcePaths[entry.resourceType]
        }))
      )
    }
  )
}

const generalExaminations: readonly ExaminationCatalogEntry[] = [
  {
    title: 'Ten Commandments',
    resourceType: 'commandments'
  },
  {
    title: 'Church precepts',
    resourceType: 'church-precepts'
  },
  {
    title: 'Order of Penance',
    resourceType: 'order-of-penance'
  },
  {
    title: 'Catholic Social Teaching',
    resourceType: 'social-teaching-themes'
  }
]

interface ExaminationCatalogDao {
  getExaminationTitleByStateOfLifeKey(
    key: string
  ): Promise<{ examinationTitle: string | null } | undefined>
}

export function createListExaminationCatalogApi(dao: ExaminationCatalogDao) {
  return {
    async list(key: string) {
      const stateOfLife = await dao.getExaminationTitleByStateOfLifeKey(key)

      if (!stateOfLife) {
        throw new AppError('NOT_FOUND', `State of life ${key} not found.`)
      }

      const catalog = [...generalExaminations]

      if (stateOfLife.examinationTitle !== null) {
        catalog.push({
          title: stateOfLife.examinationTitle,
          resourceType: 'state-of-life-examination'
        })
      }

      return catalog
    }
  }
}

export type ListExaminationCatalogApi = ReturnType<
  typeof createListExaminationCatalogApi
>

export function createExaminationCatalogDao(db: Conn) {
  return {
    getExaminationTitleByStateOfLifeKey: (key: string) =>
      db
        .selectFrom('statesOfLife')
        .leftJoin(
          'stateOfLifeExaminations',
          'stateOfLifeExaminations.stateOfLifeKey',
          'statesOfLife.key'
        )
        .select('stateOfLifeExaminations.title as examinationTitle')
        .where('statesOfLife.key', '=', key)
        .executeTakeFirst()
  } satisfies ExaminationCatalogDao
}
