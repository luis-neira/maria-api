import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import type { RegisterOptions } from 'fastify'

import type { ApiOptions } from '#src/api-options.ts'
import { getSocialTeachingThemeByIdRoute } from './get-by-id.ts'
import { listSocialTeachingThemesRoute } from './list.ts'
import { socialTeachingThemeQuestionsRoutes } from './questions/list.ts'

const socialTeachingThemesRoutes: FastifyPluginAsyncTypebox<
  ApiOptions
> = async (app, opts) => {
  // Autoload passes this feature's URL prefix in `opts`. Drop it so the
  // slices mount at the feature root instead of repeating the prefix.
  const { prefix: _prefix, ...sliceOptions } = opts as ApiOptions &
    RegisterOptions

  app.register(listSocialTeachingThemesRoute, sliceOptions)
  app.register(getSocialTeachingThemeByIdRoute, sliceOptions)

  app.register(socialTeachingThemeQuestionsRoutes, {
    ...sliceOptions,
    prefix: '/:socialTeachingThemeId/questions'
  })
}

export default socialTeachingThemesRoutes
