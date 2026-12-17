import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import type { RegisterOptions } from 'fastify'

import type { ApiOptions } from '#src/api-options.ts'
import { getStateOfLifeCategoryByKeyRoute } from './get-by-key.ts'
import { listStateOfLifeCategoriesRoute } from './list.ts'
import { listCategoryStatesOfLifeRoute } from './states-of-life/list.ts'

const stateOfLifeCategoriesRoutes: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  // Autoload passes the feature prefix in opts. Each slice inherits it.
  const { prefix: _prefix, ...sliceOptions } = opts as ApiOptions &
    RegisterOptions

  app.register(listStateOfLifeCategoriesRoute, sliceOptions)
  app.register(getStateOfLifeCategoryByKeyRoute, sliceOptions)
  app.register(listCategoryStatesOfLifeRoute, {
    ...sliceOptions,
    prefix: '/:key/states-of-life'
  })
}

export default stateOfLifeCategoriesRoutes
