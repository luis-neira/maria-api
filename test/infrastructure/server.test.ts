import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { createInterface } from 'node:readline'
import { describe, it } from 'node:test'

import { startHealthProbeFixture } from './helpers/health-probe-fixture.ts'

describe('server listen address', () => {
  it('rejects an unresolvable host without logging overview URLs', {
    timeout: 15000
  }, async t => {
    const database = await startHealthProbeFixture()
    t.after(() => database.stop())

    const invalid = spawn(
      process.execPath,
      [
        '--import',
        './test/infrastructure/helpers/unresolvable-host.ts',
        'src/server.ts'
      ],
      {
        env: {
          ...process.env,
          // biome-ignore-start lint/style/useNamingConvention: Environment variable
          DATABASE_URL: database.databaseUrl,
          HOST: 'unresolvable.invalid',
          PORT: '3000',
          API_OVERVIEW: '*',
          FASTIFY_TREE: ''
          // biome-ignore-end lint/style/useNamingConvention: Environment variable
        },
        stdio: ['ignore', 'pipe', 'pipe']
      }
    )
    const invalidClosed = once(invalid, 'close')
    t.after(async () => {
      if (invalid.exitCode === null && invalid.signalCode === null) {
        invalid.kill('SIGTERM')
        await invalidClosed
      }
    })
    let output = ''
    invalid.stdout.setEncoding('utf8')
    invalid.stdout.on('data', (chunk: string) => {
      output += chunk
    })
    const [code] = await invalidClosed
    assert.equal(code, 1)
    assert.match(output, /ENOTFOUND/)
    assert.doesNotMatch(output, /Swagger UI:/)
    assert.doesNotMatch(output, /Fastify overview:/)
  })

  it('logs overview URLs after listening and serves health', {
    timeout: 15000
  }, async t => {
    const database = await startHealthProbeFixture()
    t.after(() => database.stop())

    const reservation = createServer()
    const listening = once(reservation, 'listening')
    reservation.listen(0, '127.0.0.1')
    await listening
    const address = reservation.address()
    assert.ok(address && typeof address !== 'string')
    await new Promise<void>((resolve, reject) =>
      reservation.close(err => (err ? reject(err) : resolve()))
    )

    const server = spawn(process.execPath, ['src/server.ts'], {
      env: {
        ...process.env,
        // biome-ignore-start lint/style/useNamingConvention: Environment variable
        DATABASE_URL: database.databaseUrl,
        HOST: '0.0.0.0',
        PORT: String(address.port),
        API_OVERVIEW: '*',
        FASTIFY_TREE: ''
        // biome-ignore-end lint/style/useNamingConvention: Environment variable
      },
      stdio: ['ignore', 'pipe', 'pipe']
    })
    t.after(async () => {
      if (server.exitCode === null && server.signalCode === null) {
        const exited = once(server, 'exit')
        server.kill('SIGTERM')
        await exited
      }
    })
    const lines = createInterface({ input: server.stdout })
    const startup = (async () => {
      const messages: string[] = []

      for await (const line of lines) {
        const entry = JSON.parse(line)

        if (
          (messages.length === 0 &&
            entry.msg?.startsWith('Server listening at')) ||
          entry.msg?.startsWith('Swagger UI:') ||
          entry.msg?.startsWith('Fastify overview:')
        ) {
          messages.push(entry.msg)
        }

        if (entry.msg?.startsWith('Fastify overview:')) {
          return messages
        }
      }

      throw new Error('Server exited before logging the overview URLs')
    })()
    const [listenMessage, ...overviewMessages] = await startup

    assert.match(listenMessage, /^Server listening at http:\/\//)
    assert.deepEqual(overviewMessages, [
      `Swagger UI: http://localhost:${address.port}/api/documentation/`,
      `Fastify overview: http://localhost:${address.port}/fastify-overview-ui/`
    ])
    const response = await fetch(`http://127.0.0.1:${address.port}/health`)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), {
      status: 'pass',
      checks: { database: { status: 'pass' } }
    })
  })
})
