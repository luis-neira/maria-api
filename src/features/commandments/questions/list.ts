import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import { Type } from 'typebox'

import type { Conn } from '#db/types.ts'
import { AppError } from '#shared/errors.ts'
import { BadRequest, NotFound } from '#shared/problem-schemas.ts'
import { PositiveInt32 } from '#shared/schemas.ts'
import { makeSuccessSchema } from '#shared/success-response.ts'
import type { ApiOptions } from '#src/api-options.ts'
import { CommandmentSchema } from '../commandment.ts'

const CommandmentQuestionSchema = Type.Object({
  id: Type.Integer(),
  commandmentNumber: Type.Index(CommandmentSchema, ['number']),
  displayOrder: Type.Integer(),
  text: Type.String()
})

type CommandmentQuestion = Type.Static<typeof CommandmentQuestionSchema>

export const commandmentQuestionsRoutes: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  app.get(
    '/',
    {
      schema: {
        description:
          'Returns the Examination questions that belong to the given Commandment.',
        tags: ['commandments'],
        summary: 'Get the Examination questions of a Commandment',
        params: Type.Object({ number: PositiveInt32 }),
        response: {
          200: {
            description: 'List of Examination questions for the Commandment',
            content: {
              'application/json': {
                schema: makeSuccessSchema(Type.Array(CommandmentQuestionSchema))
              }
            }
          },
          400: {
            description: 'Invalid Commandment number',
            content: { 'application/problem+json': { schema: BadRequest } }
          },
          404: {
            description: 'Commandment not found',
            content: { 'application/problem+json': { schema: NotFound } }
          }
        }
      }
    },
    async request =>
      opts.responses.success(
        await opts.commandmentQuestionsService.listByCommandmentNumber(
          request.params.number
        )
      )
  )
}

interface CommandmentQuestionsDao {
  findByCommandmentNumber(
    number: number
  ): Promise<CommandmentQuestion[] | undefined>
}

export function createCommandmentQuestionsApi(dao: CommandmentQuestionsDao) {
  return {
    async listByCommandmentNumber(number: number) {
      const questions = await dao.findByCommandmentNumber(number)

      if (questions === undefined) {
        throw new AppError('NOT_FOUND', `Commandment ${number} not found.`)
      }

      return questions
    }
  }
}

export type CommandmentQuestionsApi = ReturnType<
  typeof createCommandmentQuestionsApi
>

export function createCommandmentQuestionsDao(db: Conn) {
  return {
    async findByCommandmentNumber(number: number) {
      const commandment = await db
        .selectFrom('commandments')
        .select(eb =>
          jsonArrayFrom(
            eb
              .selectFrom('commandmentQuestions')
              .select(['id', 'commandmentNumber', 'displayOrder', 'text'])
              .whereRef('commandmentNumber', '=', 'commandments.number')
              .orderBy('displayOrder')
          ).as('questions')
        )
        .where('number', '=', number)
        .executeTakeFirst()

      return commandment?.questions
    }
  } satisfies CommandmentQuestionsDao
}
