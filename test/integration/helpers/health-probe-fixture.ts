import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer, type Socket } from "node:net";

function message(type: string, data: Buffer) {
	const header = Buffer.alloc(5);
	header.write(type);
	header.writeUInt32BE(4 + data.length, 1);

	return Buffer.concat([header, data]);
}

const ready = message("Z", Buffer.from("I"));
const authenticated = Buffer.concat([
	message("R", Buffer.alloc(4)), // AuthenticationOk
	ready,
]);
const selectOne = Buffer.concat([
	// One unnamed int4 column in text format.
	message(
		"T",
		Buffer.from(
			"00013f636f6c756d6e3f00000000000000000000170004ffffffff0000",
			"hex",
		),
	),
	message("D", Buffer.from("00010000000131", "hex")), // One column containing "1"
	message("C", Buffer.from("SELECT 1\0")),
	ready,
]);

// Supports the protocol messages that pg uses for startup and the health probe.
// Tests that exercise PostgreSQL itself use the PGlite fixture.
export async function startHealthProbeFixture() {
	const sockets = new Set<Socket>();
	const server = createServer((socket) => {
		sockets.add(socket);
		socket.once("close", () => sockets.delete(socket));
		let pending = Buffer.alloc(0);
		let started = false;

		socket.on("data", (chunk) => {
			pending = Buffer.concat([pending, chunk]);

			while (pending.length >= (started ? 5 : 4)) {
				const offset = started ? 1 : 0;
				const length = pending.readUInt32BE(offset);
				const end = offset + length;

				assert.ok(length >= 4, "Invalid PostgreSQL message length");

				if (pending.length < end) {
					return;
				}

				const type = started ? String.fromCharCode(pending[0]) : "";
				const payload = pending.subarray(offset + 4, end);
				pending = pending.subarray(end);

				if (!started) {
					assert.equal(
						payload.readUInt32BE(),
						196608,
						"Expected a PostgreSQL 3.0 startup message",
					);
					started = true;
					socket.write(authenticated);
				} else if (type === "X") {
					socket.end();

					return;
				} else {
					assert.equal(type, "Q", "Expected a simple query");
					assert.match(payload.toString(), /^select 1\0$/i);
					socket.write(selectOne);
				}
			}
		});
	});
	const listening = once(server, "listening");
	server.listen(0, "127.0.0.1");
	await listening;
	const address = server.address();
	assert.ok(address && typeof address !== "string");

	return {
		databaseUrl: `postgres://postgres@127.0.0.1:${address.port}/postgres?sslmode=disable`,
		async waitForConnectionClose() {
			assert.equal(sockets.size, 1, "Expected one open PostgreSQL connection");
			const [socket] = sockets;

			await once(socket, "close", { signal: AbortSignal.timeout(2000) });
		},
		async stop() {
			for (const socket of sockets) {
				socket.destroy();
			}

			await new Promise<void>((resolve, reject) =>
				server.close((err) => (err ? reject(err) : resolve())),
			);
		},
	};
}
