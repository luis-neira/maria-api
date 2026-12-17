import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readdir } from 'node:fs/promises'
import { describe, it } from 'node:test'
import { promisify } from 'node:util'

import { startEmptyTestDatabase } from '../../../helpers/test-database.ts'

const execFileAsync = promisify(execFile)
const projectRoot = new URL('../../../../', import.meta.url)

describe('npm run db:migrate', () => {
  it('applies all migrations to an empty database and skips them on rerun', {
    timeout: 15000
  }, async t => {
    const database = await startEmptyTestDatabase()
    t.after(() => database.stop())

    const migrations = (await readdir(new URL('db/migrations/', projectRoot)))
      .filter(name => name.endsWith('.sql'))
      .sort()
    const commandOptions = {
      cwd: projectRoot,
      // biome-ignore lint/style/useNamingConvention: Environment variable
      env: { ...process.env, DATABASE_URL: database.databaseUrl },
      signal: t.signal
    }
    const appliedMigrations = `
				SELECT index, name, applied_at, obsolete
			FROM atdatabases_migrations_applied
			ORDER BY index
		`

    await execFileAsync('npm', ['run', 'db:migrate'], commandOptions)

    const firstRun = await database.pglite.query<{
      name: string
      obsolete: boolean
    }>(appliedMigrations)
    assert.deepEqual(
      firstRun.rows.map(({ name }) => name),
      migrations
    )
    assert.ok(firstRun.rows.every(({ obsolete }) => !obsolete))

    const state = {
      key: 'migration-test',
      // biome-ignore lint/style/useNamingConvention: pg variable
      state_of_life_category_key: 'lay-state',
      title: 'Migration test State of life'
    }
    await database.pglite.query(
      `INSERT INTO states_of_life (key, state_of_life_category_key, title)
			VALUES ($1, $2, $3)`,
      [state.key, state.state_of_life_category_key, state.title]
    )

    await execFileAsync('npm', ['run', 'db:migrate'], commandOptions)

    const secondRun = await database.pglite.query(appliedMigrations)
    assert.deepEqual(secondRun.rows, firstRun.rows)
    const saved = await database.pglite.query(
      'SELECT key, state_of_life_category_key, title FROM states_of_life WHERE key = $1',
      [state.key]
    )
    assert.deepEqual(saved.rows, [state])
  })
})
