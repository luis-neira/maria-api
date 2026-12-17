import type { DbOptions } from './plugins/db.ts'

export function validateDatabaseOptions(opts: DbOptions) {
  if (
    typeof opts.connectionString !== 'string' ||
    !opts.connectionString.trim()
  ) {
    throw new Error('Database connectionString must be a non-empty string')
  }

  const queryString = opts.connectionString.split('?', 2)[1]?.split('#', 1)[0]
  const urlParameters = new URLSearchParams(queryString)

  if (
    urlParameters.has('statement_timeout') ||
    urlParameters.has('query_timeout')
  ) {
    throw new Error(
      'Set database timeouts through DATABASE_STATEMENT_TIMEOUT_MS and DATABASE_QUERY_TIMEOUT_MS, not DATABASE_URL'
    )
  }

  const max = positiveInteger('DATABASE_POOL_MAX', opts.poolMax, 5)
  const connectionTimeoutMillis = positiveInteger(
    'DATABASE_CONNECTION_TIMEOUT_MS',
    opts.connectionTimeoutMs,
    1000
  )
  const statementTimeout = positiveInteger(
    'DATABASE_STATEMENT_TIMEOUT_MS',
    opts.statementTimeoutMs,
    4000
  )
  const queryTimeout = positiveInteger(
    'DATABASE_QUERY_TIMEOUT_MS',
    opts.queryTimeoutMs,
    5000
  )

  if (statementTimeout >= queryTimeout) {
    throw new Error(
      'DATABASE_STATEMENT_TIMEOUT_MS must be less than DATABASE_QUERY_TIMEOUT_MS'
    )
  }

  return { max, connectionTimeoutMillis, statementTimeout, queryTimeout }
}

function positiveInteger(
  name: string,
  value: string | undefined,
  fallback: number
): number {
  if (value === undefined) {
    return fallback
  }

  if (
    !/^[1-9]\d*$/.test(value) ||
    !Number.isSafeInteger(Number(value)) ||
    Number(value) > 2147483647
  ) {
    throw new Error(
      `${name} must be a positive integer no greater than 2147483647`
    )
  }

  return Number(value)
}
