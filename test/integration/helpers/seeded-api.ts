import { after, before } from 'node:test'

import { buildApp } from '#src/app.ts'
import {
  startTestDatabase,
  type TestDatabase
} from '../../helpers/test-database.ts'

/**
 * Shares one migrated, seeded database and Fastify app across the enclosing
 * suite. The GET requests leave the fixture data unchanged.
 *
 * @param prepare Adjusts the seeded data before the app starts.
 */
export function useSeededApi(
  prepare?: (database: TestDatabase) => Promise<void>
) {
  let database: TestDatabase
  let app: ReturnType<typeof buildApp>

  before(async () => {
    database = await startTestDatabase({ seed: true })
    await prepare?.(database)
    app = buildApp({
      databaseUrl: database.databaseUrl,
      overview: { swagger: false, fastify: false }
    })
    await app.ready()
  })

  after(async () => {
    try {
      if (app) {
        await app.close()
      }
    } finally {
      if (database) {
        await database.stop()
      }
    }
  })

  return {
    /** Sends a GET through Fastify injection and reads the HTTP response. */
    async get(url: string) {
      const response = await app.inject({ method: 'GET', url })

      return {
        status: response.statusCode,
        contentType: response.headers['content-type'],
        body: response.json()
      }
    }
  }
}
