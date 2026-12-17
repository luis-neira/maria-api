import dns from 'node:dns'
import { mock } from 'node:test'

const lookup = dns.lookup

// The server subprocess owns this mock and discards it when the process exits.
mock.method(dns, 'lookup', (hostname: string, ...args: unknown[]) => {
  if (hostname !== process.env.HOST) {
    return Reflect.apply(lookup, dns, [hostname, ...args])
  }

  const callback = args.at(-1) as (error: NodeJS.ErrnoException) => void
  const error = Object.assign(new Error(`getaddrinfo ENOTFOUND ${hostname}`), {
    code: 'ENOTFOUND'
  })
  process.nextTick(callback, error)
})
