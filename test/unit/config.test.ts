import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { loadConfig } from '#src/config.ts'

describe('application configuration', () => {
  it('provides the default port when it is omitted', () => {
    // biome-ignore lint/style/useNamingConvention: Environment variable
    const config = loadConfig({ DATABASE_URL: 'postgres://localhost/test' })

    assert.equal(config.port, 3000)
  })

  it('defaults to a localhost listen host', () => {
    // biome-ignore lint/style/useNamingConvention: Environment variable
    const config = loadConfig({ DATABASE_URL: 'postgres://localhost/test' })

    assert.equal(config.host, 'localhost')
  })

  for (const host of ['0.0.0.0', '::', 'api.example.com']) {
    it(`accepts the listen host ${host}`, () => {
      const config = loadConfig({
        // biome-ignore-start lint/style/useNamingConvention: Environment variable
        DATABASE_URL: 'postgres://localhost/test',
        HOST: host
        // biome-ignore-end lint/style/useNamingConvention: Environment variable
      })

      assert.equal(config.host, host)
    })
  }

  it('loads valid settings', () => {
    const config = loadConfig({
      // biome-ignore-start lint/style/useNamingConvention: Environment variable
      DATABASE_URL: 'postgres://localhost/test',
      PORT: '8080',
      API_OVERVIEW: '*',
      FASTIFY_TREE: 'routes',
      DATABASE_POOL_MAX: '7',
      CORS_ALLOWED_ORIGINS: 'https://example.com'
      // biome-ignore-end lint/style/useNamingConvention: Environment variable
    })

    assert.equal(config.port, 8080)
    assert.deepEqual(config.overview, { swagger: true, fastify: true })
    assert.equal(config.tree, 'routes')
    assert.equal(config.databaseOptions.poolMax, '7')
    assert.equal(config.corsAllowedOrigins, 'https://example.com')
  })

  for (const [value, expected] of [
    [undefined, { swagger: false, fastify: false }],
    ['', { swagger: false, fastify: false }],
    ['swagger', { swagger: true, fastify: false }],
    ['fastify', { swagger: false, fastify: true }],
    ['swagger,fastify', { swagger: true, fastify: true }],
    [' swagger,  fastify ', { swagger: true, fastify: true }],
    ['swagger fastify', { swagger: true, fastify: true }],
    ['*', { swagger: true, fastify: true }]
  ] as const) {
    it(`selects overview features for ${String(value)}`, () => {
      const config = loadConfig({
        // biome-ignore-start lint/style/useNamingConvention: Environment variable
        DATABASE_URL: 'postgres://localhost/test',
        API_OVERVIEW: value
        // biome-ignore-end lint/style/useNamingConvention: Environment variable
      })
      assert.deepEqual(config.overview, expected)
    })
  }

  for (const value of [
    'enabled',
    'swager',
    'swag*',
    '*,-swagger',
    '*,swagger'
  ]) {
    it(`rejects overview selector ${value}`, () => {
      assert.throws(
        () =>
          loadConfig({
            // biome-ignore-start lint/style/useNamingConvention: Environment variable
            DATABASE_URL: 'postgres://localhost/test',
            API_OVERVIEW: value
            // biome-ignore-end lint/style/useNamingConvention: Environment variable
          }),
        /API_OVERVIEW/
      )
    })
  }

  for (const [name, data, expected] of [
    // biome-ignore-start lint/style/useNamingConvention: Environment variable
    ['missing database URL', {}, /DATABASE_URL/],
    ['blank database URL', { DATABASE_URL: '  ' }, /connectionString/],
    ['invalid port', { PORT: '0' }, /PORT/],
    ['out of range port', { PORT: '65536' }, /PORT/],
    ['empty host', { HOST: '' }, /HOST/],
    ['blank host', { HOST: '  ' }, /HOST/],
    ['host with whitespace', { HOST: ' localhost' }, /HOST/],
    ['invalid overview', { API_OVERVIEW: 'enable' }, /API_OVERVIEW/],
    ['invalid tree', { FASTIFY_TREE: 'route' }, /FASTIFY_TREE/],
    [
      'invalid database setting',
      { DATABASE_POOL_MAX: '01' },
      /DATABASE_POOL_MAX/
    ],
    [
      'conflicting timeouts',
      { DATABASE_STATEMENT_TIMEOUT_MS: '5000' },
      /DATABASE_STATEMENT_TIMEOUT_MS/
    ],
    [
      'URL timeout',
      { DATABASE_URL: 'postgres://localhost/test?query_timeout=1' },
      /not DATABASE_URL/
    ],
    [
      'invalid CORS origin',
      { CORS_ALLOWED_ORIGINS: 'https://example.com/' },
      /CORS_ALLOWED_ORIGINS/
    ]
    // biome-ignore-end lint/style/useNamingConvention: Environment variable
  ] as const) {
    it(`rejects ${name}`, () => {
      assert.throws(
        () =>
          loadConfig({
            // biome-ignore-start lint/style/useNamingConvention: Environment variable
            DATABASE_URL: 'postgres://localhost/test',
            ...data,
            ...(name === 'missing database URL'
              ? { DATABASE_URL: undefined }
              : {})
            // biome-ignore-end lint/style/useNamingConvention: Environment variable
          }),
        expected
      )
    })
  }
})
