import closeWithGrace from 'close-with-grace'

import { buildApp } from './app.ts'
import { loadConfig } from './config.ts'
import { listenWithOverview } from './listen-with-overview.ts'

const config = loadConfig(process.env)
const app = buildApp({
  databaseUrl: config.databaseUrl,
  databaseOptions: config.databaseOptions,
  corsAllowedOrigins: config.corsAllowedOrigins,
  logger: true,
  overview: config.overview
})

closeWithGrace(async ({ signal, err }) => {
  if (err) {
    app.log.error({ err }, 'server closing with error')
  } else {
    app.log.info(`${signal} received, server closing`)
  }

  await app.close()
  app.log.info('Server closed')
})

try {
  await listenWithOverview(app, config)

  app.ready(() => {
    const printerMap = {
      routes: () => console.log(app.printRoutes()),
      plugins: () => console.error(app.printPlugins())
    }

    const printer = config.tree
      ? printerMap[config.tree as keyof typeof printerMap]
      : undefined

    printer?.()
  })
} catch (err) {
  app.log.error({ err }, 'server startup failed')

  try {
    await app.close()
  } catch (closeErr) {
    app.log.error(
      { err: closeErr },
      'failed to close server after startup error'
    )
  }

  process.exit(1)
}
