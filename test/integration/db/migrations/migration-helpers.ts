import { readdir, readFile } from "node:fs/promises";

import type { PGlite } from "@electric-sql/pglite";

export async function migrateAndSeedTwice(db: PGlite): Promise<void> {
	for (const file of (await readdir("db/migrations"))
		.filter((name) => name.endsWith(".sql"))
		.sort()) {
		await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
	}

	const seed = await readFile("db/seed.sql", "utf8");
	await db.exec(seed);
	await db.exec(seed);
}

/** Applies every migration whose file name sorts before `before`. */
export async function migrateUpTo(db: PGlite, before: string): Promise<void> {
	for (const file of (await readdir("db/migrations"))
		.filter((name) => name.endsWith(".sql") && name < before)
		.sort()) {
		await db.exec(await readFile(`db/migrations/${file}`, "utf8"));
	}
}
