import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer, type Socket } from 'node:net'

/** Adds a PostgreSQL message type and length header to the payload. */
function message(type: string, data: Buffer) {
  const header = Buffer.alloc(5)
  header.write(type)
  header.writeUInt32BE(4 + data.length, 1)

  return Buffer.concat([header, data])
}

const ready = message('Z', Buffer.from('I'))
const authenticated = Buffer.concat([
  message('R', Buffer.alloc(4)), // AuthenticationOk
  ready
])

/** Builds the wire response for SELECT 1 with the given column name. */
function selectOneResult(column: string) {
  return Buffer.concat([
    message(
      'T',
      Buffer.concat([
        Buffer.from([0, 1]), // One column.
        Buffer.from(`${column}\0`),
        Buffer.from('000000000000000000170004ffffffff0000', 'hex') // int4 in text format.
      ])
    ),
    message('D', Buffer.from('00010000000131', 'hex')), // One column containing "1".
    message('C', Buffer.from('SELECT 1\0')),
    ready
  ])
}

const selectOne = selectOneResult('?column?')
const selectOneAsValue = selectOneResult('value')

/**
 * Starts a loopback fixture that handles pg startup and simple SELECT 1 queries.
 * Use the PGlite fixture for tests that need to execute SQL.
 *
 * @param options.respondToQueries Set to false to acknowledge startup and leave queries unanswered.
 */
export async function startHealthProbeFixture({
  respondToQueries = true
}: {
  respondToQueries?: boolean
} = {}) {
  const sockets = new Set<Socket>()
  let silenceNewConnections = false
  let stopping: Promise<void> | undefined
  const server = createServer(socket => {
    sockets.add(socket)
    socket.once('close', () => sockets.delete(socket))

    if (silenceNewConnections) {
      socket.resume()

      return
    }

    let pending = Buffer.alloc(0)
    let started = false

    socket.on('data', chunk => {
      pending = Buffer.concat([pending, chunk])

      while (pending.length >= (started ? 5 : 4)) {
        const offset = started ? 1 : 0
        const length = pending.readUInt32BE(offset)
        const end = offset + length

        assert.ok(length >= 4, 'Invalid PostgreSQL message length')

        if (pending.length < end) {
          return
        }

        const type = started ? String.fromCharCode(pending[0]) : ''
        const payload = pending.subarray(offset + 4, end)
        pending = pending.subarray(end)

        if (!started) {
          assert.equal(
            payload.readUInt32BE(),
            196608,
            'Expected a PostgreSQL 3.0 startup message'
          )
          started = true
          socket.write(authenticated)
        } else if (type === 'X') {
          socket.end()

          return
        } else {
          assert.equal(type, 'Q', 'Expected a simple query')
          const query = /^select 1( as value)?\0$/i.exec(payload.toString())
          assert.ok(query, 'Expected SELECT 1 with an optional value alias')

          if (respondToQueries) {
            socket.write(query[1] ? selectOneAsValue : selectOne)
          }
        }
      }
    })
  })
  const listening = once(server, 'listening')
  server.listen(0, '127.0.0.1')
  await listening
  const address = server.address()
  assert.ok(address && typeof address !== 'string')

  return {
    databaseUrl: `postgres://postgres@127.0.0.1:${address.port}/postgres?sslmode=disable`,

    /** Controls replies to subsequent queries on open and future connections. */
    setQueryResponses(enabled: boolean) {
      respondToQueries = enabled
    },

    /** Drops open sockets and accepts new connections on the same port without replying. */
    disconnectAndSilenceNewConnections() {
      silenceNewConnections = true

      for (const socket of sockets) {
        socket.destroy()
      }
    },

    /** Waits for the next TCP connection. Pass the test signal to cancel the wait. */
    async waitForConnection(signal: AbortSignal) {
      await once(server, 'connection', { signal })
    },

    /** Waits up to two seconds for the fixture's sole open connection to close. */
    async waitForConnectionClose() {
      assert.equal(sockets.size, 1, 'Expected one open PostgreSQL connection')
      const [socket] = sockets

      await once(socket, 'close', { signal: AbortSignal.timeout(2000) })
    },

    /** Closes all sockets and the listener. Repeated calls share the same promise. */
    stop() {
      if (stopping) {
        return stopping
      }

      for (const socket of sockets) {
        socket.destroy()
      }

      stopping = new Promise<void>((resolve, reject) =>
        server.close(err => (err ? reject(err) : resolve()))
      )

      return stopping
    }
  }
}
