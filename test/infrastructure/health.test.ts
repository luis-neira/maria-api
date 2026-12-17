import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { buildApp } from '#src/app.ts'
import { startTestDatabase } from '../helpers/test-database.ts'
import { startHealthProbeFixture } from './helpers/health-probe-fixture.ts'

describe('/health', () => {
  it('reports pass with no-store caching when the database answers', async t => {
    const database = await startTestDatabase()
    const app = buildApp({
      databaseUrl: database.databaseUrl,
      overview: { swagger: false, fastify: false }
    })
    t.after(() => app.close().finally(database.stop))
    app.addHook('preSerialization', async (_request, _reply, payload) => ({
      ...(payload as object),
      unexpected: true
    }))

    const response = await app.inject({ url: '/health' })

    assert.equal(response.statusCode, 200)
    assert.equal(response.headers['cache-control'], 'no-store')
    assert.deepEqual(response.json(), {
      status: 'pass',
      checks: { database: { status: 'pass' } }
    })
  })

  it('reports fail with no-store caching after the database disconnects', async t => {
    const database = await startHealthProbeFixture()
    t.after(() => database.stop())
    const app = buildApp({
      databaseUrl: database.databaseUrl,
      overview: { swagger: false, fastify: false }
    })
    t.after(() => app.close())
    app.addHook('preSerialization', async (_request, _reply, payload) => ({
      ...(payload as object),
      unexpected: true
    }))
    await app.ready()
    assert.equal((await app.inject({ url: '/health' })).statusCode, 200)

    await database.stop()
    const response = await app.inject({ url: '/health' })

    assert.equal(response.statusCode, 503)
    assert.equal(response.headers['cache-control'], 'no-store')
    assert.deepEqual(response.json(), {
      status: 'fail',
      checks: { database: { status: 'fail' } }
    })
  })
})
