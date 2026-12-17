import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import type { RegisterOptions } from 'fastify'

import type { ApiOptions } from '#src/api-options.ts'
import { getCommandmentByNumberRoute } from './get-by-number.ts'
import { listCommandmentsRoute } from './list.ts'
import { commandmentQuestionsRoutes } from './questions/list.ts'

const commandmentsRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
  app,
  opts
) => {
  // Autoload passes this feature's URL prefix in `opts`. Drop it so the
  // slices mount at the feature root instead of repeating the prefix.
  const { prefix: _prefix, ...sliceOptions } = opts as ApiOptions &
    RegisterOptions

  app.register(listCommandmentsRoute, sliceOptions)
  app.register(getCommandmentByNumberRoute, sliceOptions)

  app.register(commandmentQuestionsRoutes, {
    ...sliceOptions,
    prefix: '/:number/questions'
  })
}

export default commandmentsRoutes
