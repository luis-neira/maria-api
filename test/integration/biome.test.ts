import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { it } from "node:test";

it("reports unbraced control flow and accepts braced control flow", (t) => {
	const directory = mkdtempSync(join(tmpdir(), "biome-fixtures-"));
	t.after(() => rmSync(directory, { recursive: true, force: true }));
	cpSync("test/fixtures/biome/braces", directory, { recursive: true });
	const lint = (name: string) =>
		spawnSync(
			"node_modules/.bin/biome",
			[
				"lint",
				"--reporter=json",
				`--config-path=${resolve("biome.json")}`,
				join(directory, name),
			],
			{
				encoding: "utf8",
			},
		);
	const invalid = lint("invalid.js");
	const valid = lint("valid.js");

	assert.equal(invalid.status, 1);
	assert.deepEqual(
		JSON.parse(invalid.stdout).diagnostics.map(
			(diagnostic: { category: string }) => diagnostic.category,
		),
		["lint/style/useBlockStatements"],
	);
	assert.equal(valid.status, 0);
	assert.deepEqual(JSON.parse(valid.stdout).diagnostics, []);
});
