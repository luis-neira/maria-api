import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { parseCorsOrigins } from '#src/cors-origins.ts'

describe('parseCorsOrigins', () => {
  for (const entry of [
    'not a url',
    'ftp://a.example',
    'https://a.example/path',
    'https://a.example/',
    'https://*.example.com',
    'https://api*.example.com'
  ]) {
    it(`rejects the invalid origin "${entry}"`, () => {
      assert.throws(() => parseCorsOrigins(entry), {
        message: `Invalid CORS_ALLOWED_ORIGINS entry: ${entry}`
      })
    })
  }
})
