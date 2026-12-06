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

it("enforces DAO contracts and undefined lookup results", (t) => {
	const directory = mkdtempSync(join(tmpdir(), "biome-dao-"));
	t.after(() => rmSync(directory, { recursive: true, force: true }));
	cpSync("test/fixtures/biome/dao", directory, { recursive: true });
	for (const name of [
		"missing-satisfies",
		"async-missing-satisfies",
		"value-import",
		"return-null",
		"coalesce-null",
		"arrow-missing-satisfies",
		"multiple-imports",
		"arrow-value-import",
		"similar-import",
	]) {
		const result = spawnSync(
			"node_modules/.bin/biome",
			[
				"lint",
				"--reporter=json",
				`--config-path=${resolve("biome.json")}`,
				join(directory, `${name}-dao.ts`),
			],
			{ encoding: "utf8" },
		);
		assert.equal(result.status, 1, name);
		assert.ok(
			JSON.parse(result.stdout).diagnostics.some(
				(diagnostic: { category: string }) => diagnostic.category === "plugin",
			),
			name,
		);
	}

	const valid = spawnSync(
		"node_modules/.bin/biome",
		[
			"lint",
			"--reporter=json",
			`--config-path=${resolve("biome.json")}`,
			join(directory, "valid-dao.ts"),
		],
		{ encoding: "utf8" },
	);
	assert.equal(valid.status, 0);
	const arrow = spawnSync(
		"node_modules/.bin/biome",
		[
			"lint",
			"--reporter=json",
			`--config-path=${resolve("biome.json")}`,
			join(directory, "arrow-valid-dao.ts"),
		],
		{ encoding: "utf8" },
	);
	assert.equal(arrow.status, 0);
	const asyncFactory = spawnSync(
		"node_modules/.bin/biome",
		[
			"lint",
			"--reporter=json",
			`--config-path=${resolve("biome.json")}`,
			join(directory, "async-valid-dao.ts"),
		],
		{ encoding: "utf8" },
	);
	assert.equal(asyncFactory.status, 0);
	const multiple = spawnSync(
		"node_modules/.bin/biome",
		[
			"lint",
			"--reporter=json",
			`--config-path=${resolve("biome.json")}`,
			join(directory, "two-invalid-dao.ts"),
		],
		{ encoding: "utf8" },
	);
	assert.equal(
		JSON.parse(multiple.stdout).diagnostics.filter(
			(diagnostic: { message: string }) =>
				diagnostic.message === "Import the DAO contract with import type.",
		).length,
		2,
	);
});

it("rejects a service importing another service", (t) => {
	const directory = mkdtempSync(join(tmpdir(), "biome-fixtures-"));
	t.after(() => rmSync(directory, { recursive: true, force: true }));
	cpSync("test/fixtures/biome/dependencies", directory, { recursive: true });
	const result = spawnSync(
		"node_modules/.bin/biome",
		[
			"lint",
			"--reporter=json",
			`--config-path=${resolve("biome.json")}`,
			join(directory, "invalid-service.ts"),
		],
		{ encoding: "utf8" },
	);

	assert.equal(result.status, 1);
	assert.match(result.stdout, /Service imports/);
});

it("enforces each layer's import allow-list while leaving main unrestricted", (t) => {
	const directory = mkdtempSync(join(tmpdir(), "biome-dependencies-"));
	t.after(() => rmSync(directory, { recursive: true, force: true }));
	cpSync("test/fixtures/biome/dependencies", directory, { recursive: true });
	const lint = (name: string) =>
		spawnSync(
			"node_modules/.bin/biome",
			[
				"lint",
				"--reporter=json",
				`--config-path=${resolve("biome.json")}`,
				join(directory, name),
			],
			{ encoding: "utf8" },
		);

	assert.match(lint("invalid-dao.ts").stdout, /DAO imports/);
	assert.match(lint("foreign-type-service.ts").stdout, /Service imports/);
	assert.match(lint("comment-spoof-service.ts").stdout, /Service imports/);
	assert.match(lint("dynamic-service.ts").stdout, /noRestrictedImports/);
	assert.match(lint("dynamic-relative-service.ts").stdout, /Service imports/);
	assert.match(lint("foreign-dao.ts").stdout, /own service contract/);
	assert.match(lint("dynamic-dao.ts").stdout, /DAO imports/);
	assert.match(lint("reexport-service.ts").stdout, /noRestrictedImports/);
	assert.match(lint("reexport-dao.ts").stdout, /DAO imports/);
	assert.match(lint("require-service.ts").stdout, /Service imports/);
	assert.match(lint("require-dao.ts").stdout, /DAO imports/);
	assert.match(lint("require-package-service.ts").stdout, /Service imports/);
	assert.match(lint("require-package-dao.ts").stdout, /DAO imports/);
	assert.match(lint("require-routes.ts").stdout, /Controller imports/);
	assert.match(lint("valid-foreign-dao.ts").stdout, /own service contract/);
	assert.match(lint("invalid-routes.ts").stdout, /Controller imports/);
	assert.equal(lint("valid-service.ts").status, 0);
	assert.equal(lint("commented-service.ts").status, 0);
	assert.equal(lint("valid-dao.ts").status, 0);
	assert.equal(lint("commented-dao.ts").status, 0);
	assert.equal(lint("valid-routes.ts").status, 0);
	assert.equal(lint("valid-require-service.ts").status, 0);
	assert.equal(lint("valid-require-dao.ts").status, 0);
	assert.equal(lint("valid-require-routes.ts").status, 0);
	assert.equal(lint("app.ts").status, 0);
});
