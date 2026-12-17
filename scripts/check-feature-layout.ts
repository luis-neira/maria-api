import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const root = resolve(process.argv[2] ?? '.')
const source = join(root, 'src/features')
const missing: string[] = []

function checkDirectory(testDirectory: string, featurePath = '') {
  for (const entry of readdirSync(testDirectory, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue
    }

    const childPath = join(featurePath, entry.name)
    const childDirectory = join(testDirectory, entry.name)
    const sourceDirectory = join(source, childPath)

    if (
      !existsSync(sourceDirectory) ||
      !statSync(sourceDirectory).isDirectory()
    ) {
      missing.push(relative(root, childDirectory))
    }

    checkDirectory(childDirectory, childPath)
  }
}

for (const tree of ['unit', 'integration']) {
  const directory = join(root, 'test', tree, 'features')

  if (existsSync(directory)) {
    checkDirectory(directory)
  }
}

if (missing.length > 0) {
  console.error(
    `Test directories without matching source directories:\n${missing.join('\n')}`
  )
  process.exitCode = 1
}
