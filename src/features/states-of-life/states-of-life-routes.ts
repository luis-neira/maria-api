import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import type { RegisterOptions } from 'fastify'

import type { ApiOptions } from '#src/api-options.ts'
import examinationRoutes from './examination/examination-routes.ts'
import { listExaminationCatalogRoute } from './examination-catalog/list.ts'
import { getStateOfLifeByKeyRoute } from './get-by-key.ts'
import { listStatesOfLifeRoute } from './list.ts'

const statesOfLifeRoutes: FastifyPluginAsyncTypebox<ApiOptions> = async (
  app,
  opts
) => {
  // Fastify already applied the feature prefix when mounting this plugin.
  const { prefix: _prefix, ...sliceOptions } = opts as ApiOptions &
    RegisterOptions

  app.register(listStatesOfLifeRoute, sliceOptions)
  app.register(getStateOfLifeByKeyRoute, sliceOptions)
  app.register(listExaminationCatalogRoute, {
    ...sliceOptions,
    prefix: '/:key/examination-catalog'
  })
  app.register(examinationRoutes, {
    ...sliceOptions,
    prefix: '/:key/examination'
  })
}

export default statesOfLifeRoutes
