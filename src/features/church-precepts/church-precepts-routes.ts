import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import type { RegisterOptions } from 'fastify'

import type { ApiOptions } from '#src/api-options.ts'
import { getChurchPreceptByIdRoute } from './get-by-id/get-church-precept-by-id-routes.ts'
import { listChurchPreceptsRoute } from './list/list-church-precepts-routes.ts'
import { churchPreceptQuestionsRoutes } from './questions/list/church-precept-questions-routes.ts'

const churchPreceptsRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
  app,
  opts
) => {
  // Autoload passes this feature's URL prefix in `opts`. Drop it so the
  // slices mount at the feature root instead of repeating the prefix.
  const { prefix: _prefix, ...sliceOptions } = opts as ApiOptions &
    RegisterOptions

  app.register(listChurchPreceptsRoute, sliceOptions)
  app.register(getChurchPreceptByIdRoute, sliceOptions)

  app.register(churchPreceptQuestionsRoutes, {
    ...sliceOptions,
    prefix: '/:churchPreceptId/questions'
  })
}

export default churchPreceptsRoutes
