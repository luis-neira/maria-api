import { fileURLToPath } from 'node:url'

import autoload from '@fastify/autoload'
import type { FastifyPluginAsync, RegisterOptions } from 'fastify'

import type { ApiOptions } from '../api-options.ts'

const apiRoutes: FastifyPluginAsync<ApiOptions> = async (api, opts) => {
  // Registration options belong to this plugin, not to each resource.
  const {
    prefix: _prefix,
    logLevel: _logLevel,
    logSerializers: _logSerializers,
    ...sharedOptions
  } = opts as ApiOptions & RegisterOptions

  const autoloadOptions = {
    maxDepth: 1,
    matchFilter: /^\/[^/]+\/[^/]+-routes\.ts$/,
    options: sharedOptions
  }

  api.register(autoload, {
    ...autoloadOptions,
    dir: fileURLToPath(new URL('../features', import.meta.url))
  })
}

export default apiRoutes
