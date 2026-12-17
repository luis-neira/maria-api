import assert from 'node:assert/strict'
import { EventEmitter, once } from 'node:events'
import { createServer, type Socket } from 'node:net'
import { describe, it } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'

import Fastify, { type FastifyServerOptions } from 'fastify'
import { sql } from 'kysely'

import dbPlugin, { type DbOptions } from '#src/plugins/db.ts'
import { startHealthProbeFixture } from '../helpers/health-probe-fixture.ts'

function buildDbApp(options: DbOptions, fastifyOptions?: FastifyServerOptions) {
  const app = Fastify(fastifyOptions)
  app.register(dbPlugin, options)

  return app
}

describe('database plugin infrastructure', { concurrency: true }, () => {
  describe('db plugin', () => {
    it('closes the connection opened at startup when the app closes', async t => {
      const database = await startHealthProbeFixture()
      const app = buildDbApp({
        connectionString: database.databaseUrl
      })
      t.after(async () => {
        try {
          await app.close()
        } finally {
          await database.stop()
        }
      })
      await app.ready()
      const connectionClosed = database.waitForConnectionClose()

      await Promise.all([connectionClosed, app.close()])
    })

    for (const [name, value] of [
      ['missing', undefined],
      ['null', null],
      ['non-string', 42],
      ['empty', ''],
      ['whitespace-only', ' \t\n']
    ] as const) {
      it(`rejects a ${name} connection string at boot`, async t => {
        const app = buildDbApp({
          connectionString: value as string
        })
        t.after(() => app.close())

        await assert.rejects(async () => app.ready(), {
          message: 'Database connectionString must be a non-empty string'
        })
      })
    }

    it('fails app boot when the database cannot be reached', async t => {
      const database = await startHealthProbeFixture()
      const { databaseUrl } = database
      await database.stop()
      const app = buildDbApp({
        connectionString: databaseUrl
      })
      t.after(() => app.close())

      await assert.rejects(async () => app.ready(), { code: 'ECONNREFUSED' })
    })

    it('shares one probe between concurrent health checks', async t => {
      const database = await startHealthProbeFixture()
      const app = buildDbApp({
        connectionString: database.databaseUrl
      })
      t.after(() => app.close().finally(database.stop))
      await app.ready()

      const first = app.checkDatabaseHealth()
      const second = app.checkDatabaseHealth()

      assert.equal(first, second)
      assert.deepEqual(await Promise.all([first, second]), [true, true])
      const next = app.checkDatabaseHealth()
      assert.notEqual(next, first)
      assert.equal(await next, true)
    })

    it('reports unhealthy within the deadline when the database accepts connections but never answers', {
      timeout: 5000
    }, async t => {
      const database = await startHealthProbeFixture()
      const poolEvents = new EventEmitter()
      const app = buildDbApp(
        {
          connectionString: database.databaseUrl,
          connectionTimeoutMs: '5000'
        },
        {
          logger: {
            level: 'error',
            stream: {
              write(line: string) {
                if (line.includes('idle database client error')) {
                  poolEvents.emit('idle-disconnect')
                }
              }
            }
          }
        }
      )
      t.after(() => database.stop().finally(() => app.close()))
      await app.ready()

      // Wait for pg to remove the old connection before probing the silent listener.
      const disconnected = once(poolEvents, 'idle-disconnect', {
        signal: t.signal
      })
      database.disconnectAndSilenceNewConnections()
      await disconnected

      const startedAt = Date.now()
      const accepted = database.waitForConnection(t.signal)
      const [healthy] = await Promise.all([app.checkDatabaseHealth(), accepted])

      assert.equal(healthy, false)
      assert.ok(Date.now() - startedAt < 3000)
    })
  })

  describe('database startup deadline', () => {
    it('fails startup when a server accepts a connection but does not answer', async t => {
      const sockets: Socket[] = []
      const server = createServer(socket => {
        sockets.push(socket)
        socket.resume()
      })
      const listening = once(server, 'listening')
      server.listen(0, '127.0.0.1')
      await listening
      t.after(async () => {
        for (const socket of sockets) {
          socket.destroy()
        }

        await new Promise<void>((resolve, reject) =>
          server.close(err => (err ? reject(err) : resolve()))
        )
      })
      const address = server.address()
      assert.ok(address && typeof address !== 'string')
      const app = buildDbApp({
        connectionString: `postgres://postgres@127.0.0.1:${address.port}/postgres?sslmode=disable`
      })
      t.after(() => app.close())
      const result = await Promise.race([
        app.ready().then(
          () => 'ready',
          () => 'failed'
        ),
        delay(2500, 'timed out', { ref: false })
      ])
      assert.equal(result, 'failed')
    })
  })

  describe('database deadlines', () => {
    it('bounds pool acquisition and shares a pending health probe until it settles', async t => {
      const database = await startHealthProbeFixture()
      const app = buildDbApp({
        connectionString: database.databaseUrl,
        poolMax: '1',
        connectionTimeoutMs: '1200'
      })
      let release: (() => void) | undefined
      let task: Promise<void> | undefined
      t.after(async () => {
        try {
          release?.()
          await task
        } finally {
          try {
            await app.close()
          } finally {
            await database.stop()
          }
        }
      })
      await app.ready()
      let acquired!: () => void
      const holding = new Promise<void>(resolve => {
        release = resolve
      })
      const ready = new Promise<void>(resolve => {
        acquired = resolve
      })
      task = app.db.connection().execute(async () => {
        acquired()
        await holding
      })
      await Promise.race([ready, task])
      const first = app.checkDatabaseHealth()
      // Queue both acquisitions so their deadlines overlap while the pool is full.
      const timedOut = assert.rejects(
        sql`select 1`.execute(app.db),
        /timeout exceeded when trying to connect/
      )
      const health = first.then(healthy => {
        assert.equal(healthy, false)
        assert.equal(app.checkDatabaseHealth(), first)
      })
      await Promise.all([health, timedOut])
      release?.()
      await task
      assert.equal(await app.checkDatabaseHealth(), true)
    })

    it('fails startup when the connected server stops answering the startup query', async t => {
      const database = await startHealthProbeFixture({
        respondToQueries: false
      })

      const app = buildDbApp({
        connectionString: database.databaseUrl,
        statementTimeoutMs: '100',
        queryTimeoutMs: '250'
      })
      t.after(() => app.close().finally(database.stop))

      await assert.rejects(async () => app.ready(), /Query read timeout/)
    })

    it('discards a connection after a silent query and recovers with a new connection', async t => {
      const database = await startHealthProbeFixture()

      const app = buildDbApp({
        connectionString: database.databaseUrl,
        poolMax: '1',
        statementTimeoutMs: '100',
        queryTimeoutMs: '250'
      })
      t.after(() => app.close().finally(database.stop))
      await app.ready()

      database.setQueryResponses(false)
      await Promise.all([
        database.waitForConnectionClose(),
        assert.rejects(sql`select 1`.execute(app.db), /Query read timeout/)
      ])

      database.setQueryResponses(true)
      assert.equal(
        (await sql<{ value: number }>`select 1 as value`.execute(app.db))
          .rows[0]?.value,
        1
      )
    })

    for (const [name, options] of [
      ['zero pool size', { poolMax: '0' }],
      ['invalid acquisition timeout', { connectionTimeoutMs: '1.5' }],
      ['invalid statement timeout', { statementTimeoutMs: '-1' }],
      ['invalid query deadline', { queryTimeoutMs: '' }],
      [
        'statement timeout not shorter than query deadline',
        { statementTimeoutMs: '5000' }
      ]
    ] as const) {
      it(`rejects ${name} at startup`, async t => {
        const app = buildDbApp({
          connectionString: 'postgres://localhost/test',
          ...options
        })
        t.after(() => app.close())
        await assert.rejects(async () => app.ready(), /DATABASE_/)
      })
    }
  })

  describe('database URL timeout settings', () => {
    for (const parameter of ['statement_timeout', 'query_timeout']) {
      it(`rejects ${parameter} in the connection URL`, async t => {
        const app = buildDbApp({
          connectionString: `postgres://localhost/test?${parameter}=0`
        })
        t.after(() => app.close())
        await assert.rejects(async () => app.ready(), /not DATABASE_URL/)
      })
    }
  })
})
