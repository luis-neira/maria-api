import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { listenWithOverview } from '#src/listen-with-overview.ts'

describe('overview URLs at startup', () => {
  for (const { name, host, overview, expected } of [
    {
      name: 'logs both URLs with localhost for a wildcard listen address',
      host: '0.0.0.0',
      overview: { swagger: true, fastify: true },
      expected: [
        'Swagger UI: http://localhost:4321/api/documentation/',
        'Fastify overview: http://localhost:4321/fastify-overview-ui/'
      ]
    },
    {
      name: 'logs only the Swagger URL when Swagger is selected',
      host: 'localhost',
      overview: { swagger: true, fastify: false },
      expected: ['Swagger UI: http://localhost:4321/api/documentation/']
    },
    {
      name: 'logs only the Fastify URL when Fastify overview is selected',
      host: '127.0.0.1',
      overview: { swagger: false, fastify: true },
      expected: ['Fastify overview: http://127.0.0.1:4321/fastify-overview-ui/']
    },
    {
      name: 'logs neither URL when the overview is disabled',
      host: '127.0.0.1',
      overview: { swagger: false, fastify: false },
      expected: []
    }
  ]) {
    it(name, async () => {
      const config = { host, port: 4321, overview }
      const listening = Promise.withResolvers<string>()
      const messages: string[] = []
      const app = {
        listen: () => listening.promise,
        log: {
          info(message: string) {
            messages.push(message)
          }
        }
      }

      const startup = listenWithOverview(app, config)

      assert.deepEqual(messages, [])
      listening.resolve(`http://${host}:4321`)
      await startup
      assert.deepEqual(messages, expected)
    })
  }
})
