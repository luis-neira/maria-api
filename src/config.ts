import envSchema from 'env-schema'

import { parseCorsOrigins } from './cors-origins.ts'
import { validateDatabaseOptions } from './database-options.ts'

interface Environment {
  // biome-ignore-start lint/style/useNamingConvention: Environment variable
  DATABASE_URL: string
  PORT: string
  HOST: string
  DATABASE_POOL_MAX?: string
  DATABASE_CONNECTION_TIMEOUT_MS?: string
  DATABASE_STATEMENT_TIMEOUT_MS?: string
  DATABASE_QUERY_TIMEOUT_MS?: string
  CORS_ALLOWED_ORIGINS?: string
  API_OVERVIEW?: string
  FASTIFY_TREE?: '' | 'routes' | 'plugins'
  // biome-ignore-end lint/style/useNamingConvention: Environment variable
}

export function loadConfig(data: NodeJS.ProcessEnv) {
  const env = envSchema<Environment>({
    env: false,
    data,
    schema: {
      type: 'object',
      required: ['DATABASE_URL'],
      properties: {
        // biome-ignore-start lint/style/useNamingConvention: Environment variable
        DATABASE_URL: { type: 'string', minLength: 1 },
        PORT: { type: 'string', default: '3000', pattern: '^[0-9]+$' },
        HOST: { type: 'string', default: 'localhost', pattern: '^\\S+$' },
        DATABASE_POOL_MAX: { type: 'string' },
        DATABASE_CONNECTION_TIMEOUT_MS: { type: 'string' },
        DATABASE_STATEMENT_TIMEOUT_MS: { type: 'string' },
        DATABASE_QUERY_TIMEOUT_MS: { type: 'string' },
        CORS_ALLOWED_ORIGINS: { type: 'string' },
        API_OVERVIEW: { type: 'string' },
        FASTIFY_TREE: { type: 'string', enum: ['', 'routes', 'plugins'] }
        // biome-ignore-end lint/style/useNamingConvention: Environment variable
      }
    }
  })
  const port = Number(env.PORT)

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535')
  }

  const databaseOptions = {
    poolMax: env.DATABASE_POOL_MAX,
    connectionTimeoutMs: env.DATABASE_CONNECTION_TIMEOUT_MS,
    statementTimeoutMs: env.DATABASE_STATEMENT_TIMEOUT_MS,
    queryTimeoutMs: env.DATABASE_QUERY_TIMEOUT_MS
  }
  validateDatabaseOptions({
    connectionString: env.DATABASE_URL,
    ...databaseOptions
  })
  parseCorsOrigins(env.CORS_ALLOWED_ORIGINS)
  const selectors = (env.API_OVERVIEW ?? '').split(/[\s,]+/).filter(Boolean)

  if (
    selectors.some(
      selector => !['swagger', 'fastify', '*'].includes(selector)
    ) ||
    (selectors.includes('*') && selectors.length !== 1)
  ) {
    throw new Error('API_OVERVIEW must contain swagger, fastify, or * alone')
  }

  return {
    databaseUrl: env.DATABASE_URL,
    databaseOptions,
    corsAllowedOrigins: env.CORS_ALLOWED_ORIGINS,
    port,
    host: env.HOST,
    overview: {
      swagger: selectors.includes('*') || selectors.includes('swagger'),
      fastify: selectors.includes('*') || selectors.includes('fastify')
    },
    tree: env.FASTIFY_TREE
  }
}
