import type { loadConfig } from './config.ts'

type ListenConfig = Pick<
  ReturnType<typeof loadConfig>,
  'host' | 'port' | 'overview'
>

type Server = {
  listen(address: Pick<ListenConfig, 'host' | 'port'>): Promise<string>
  log: { info(message: string): void }
}

export async function listenWithOverview(
  app: Server,
  { host, port, overview }: ListenConfig
) {
  await app.listen({ host, port })

  if (!overview.swagger && !overview.fastify) {
    return
  }

  const displayHost = ['0.0.0.0', '::'].includes(host)
    ? 'localhost'
    : host.includes(':')
      ? `[${host}]`
      : host
  const origin = `http://${displayHost}:${port}`

  if (overview.swagger) {
    app.log.info(`Swagger UI: ${origin}/api/documentation/`)
  }

  if (overview.fastify) {
    app.log.info(`Fastify overview: ${origin}/fastify-overview-ui/`)
  }
}
