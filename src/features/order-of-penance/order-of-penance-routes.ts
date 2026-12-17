import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import type { RegisterOptions } from 'fastify'

import type { ApiOptions } from '#src/api-options.ts'
import { getOrderOfPenanceFormRoute } from './get-form.ts'
import gospelSayingsRoutes from './gospel-sayings/gospel-sayings-routes.ts'
import { prepQuestionsRoutes } from './prep-questions/list.ts'

const orderOfPenanceRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
  app,
  opts
) => {
  // Fastify already applied this prefix when mounting the resource.
  const { prefix: _prefix, ...sliceOptions } = opts as ApiOptions &
    RegisterOptions

  app.register(getOrderOfPenanceFormRoute, sliceOptions)

  app.register(prepQuestionsRoutes, {
    ...sliceOptions,
    prefix: '/prep-questions'
  })

  app.register(gospelSayingsRoutes, {
    ...sliceOptions,
    prefix: '/gospel-sayings'
  })
}

export default orderOfPenanceRoutes
