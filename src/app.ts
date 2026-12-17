import { createRequire } from 'node:module'

import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import Swagger from '@fastify/swagger'
import SwaggerUi from '@fastify/swagger-ui'
import Fastify, {
  type FastifyPluginCallback,
  type FastifyServerOptions
} from 'fastify'
import type { FastifyOverviewOptions } from 'fastify-overview'
import { Type } from 'typebox'

import { createApiOptions } from './api-options.ts'
import { errorHandler, notFoundHandler } from './app-handlers.ts'
import { parseCorsOrigins } from './cors-origins.ts'
import apiRoutes from './plugins/api.ts'
import dbPlugin, { type DbOptions } from './plugins/db.ts'

// Everything the app needs from the outside. Only server.ts reads process.env.
export interface AppOptions extends FastifyServerOptions {
  databaseUrl: string
  databaseOptions?: Omit<DbOptions, 'connectionString'>
  corsAllowedOrigins?: string
  overview: { swagger: boolean; fastify: boolean }
}

type FatifyOverview = FastifyPluginCallback<FastifyOverviewOptions>

const req = createRequire(import.meta.url)
const pkg: { name: string; description: string; version: string } =
  req('../package.json')

export function buildApp({
  databaseUrl,
  databaseOptions,
  corsAllowedOrigins,
  overview,
  ...fastifyOpts
}: AppOptions) {
  const origins = parseCorsOrigins(corsAllowedOrigins)
  const app = Fastify(fastifyOpts)

  if (overview.fastify) {
    const overview: FatifyOverview = req('fastify-overview')
    app.register(overview, {
      exposeRoute: true
    })
  }

  if (overview.fastify || overview.swagger) {
    app.addHook('onRoute', routeOptions => {
      if (
        routeOptions.url === '/fastify-overview-ui' ||
        routeOptions.url.startsWith('/fastify-overview-ui/') ||
        routeOptions.url === '/api/documentation' ||
        routeOptions.url.startsWith('/api/documentation/')
      ) {
        routeOptions.helmet = {
          contentSecurityPolicy: false
        }
      }
    })
  }

  // Set at the root, so every plugin inherits them
  app.setErrorHandler(errorHandler)
  app.setNotFoundHandler(notFoundHandler(app))

  app.register(helmet, {
    contentSecurityPolicy: {
      useDefaults: false,
      directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] }
    },
    strictTransportSecurity: false
  })

  if (overview.swagger) {
    app.register(Swagger, {
      openapi: {
        openapi: '3.0.0',
        info: {
          title: pkg.name,
          description: pkg.description,
          version: pkg.version
        },
        tags: [
          {
            name: 'commandments',
            description: 'The Ten Commandments in the Catholic numbering.'
          },
          {
            name: 'church-precepts',
            description: 'The five obligations the Church places on Catholics.'
          },
          {
            name: 'social-teaching-themes',
            description: "The seven themes of the Church's social teaching."
          },
          {
            name: 'order-of-penance',
            description:
              'The Order of Penance form: Prep questions and Gospel sayings.'
          },
          {
            name: 'state-of-life-categories',
            description:
              'Categories of related States of life, such as the Clerical state.'
          },
          {
            name: 'states-of-life',
            description:
              'Groups of people an examination may be written for, such as married people or priests.'
          }
        ]
      },
      transform: ({ schema, url }) => ({
        schema:
          url === '/json-overview-ui' ? { ...schema, hide: true } : schema,
        url
      })
    })
    app.register(SwaggerUi, {
      routePrefix: '/api/documentation',
      // biome-ignore lint/style/useNamingConvention: Vender prop
      staticCSP: true
    })
  }

  if (overview.fastify) {
    app.register(req('fastify-overview-ui'))
  }

  app.register(cors, {
    delegator: (request, callback) => {
      const ordinaryOptions =
        request.method === 'OPTIONS' &&
        (!request.headers.origin ||
          !request.headers['access-control-request-method'])
      callback(null, {
        origin: ordinaryOptions ? false : origins,
        methods: ['GET', 'HEAD'],
        allowedHeaders: [],
        exposedHeaders: ['Allow', 'WWW-Authenticate'],
        maxAge: 600
      })
    }
  })

  app.register(dbPlugin, { ...databaseOptions, connectionString: databaseUrl })

  // The wrapper uses object options for the prefix. The API plugin
  // uses a callback to access the database exposed during boot.
  app.register(
    async api => {
      api.register(apiRoutes, ({ db }) => createApiOptions(db))
    },
    { prefix: '/api' }
  )

  // Outside /api: for the load balancer, not part of the API
  const healthResponse = (status: 'pass' | 'fail') =>
    Type.Object({
      status: Type.Literal(status),
      checks: Type.Object({
        database: Type.Object({ status: Type.Literal(status) })
      })
    })

  app.get(
    '/health',
    {
      schema: {
        hide: true,
        response: {
          200: healthResponse('pass'),
          503: healthResponse('fail')
        }
      }
    },
    async (_request, reply) => {
      const healthy = await app.checkDatabaseHealth()
      const status = healthy ? 'pass' : 'fail'

      return reply
        .header('Cache-Control', 'no-store')
        .code(healthy ? 200 : 503)
        .send({ status, checks: { database: { status } } })
    }
  )

  return app
}
