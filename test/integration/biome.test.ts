import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";

function lint(file: string) {
	return spawnSync(
		"node_modules/.bin/biome",
		["lint", "--reporter=json", `--config-path=${resolve("biome.json")}`, file],
		{ encoding: "utf8" },
	);
}

describe("Biome checks", () => {
	it("reports unbraced control flow and accepts braced control flow", (t) => {
		const directory = mkdtempSync(join(tmpdir(), "biome-fixtures-"));
		t.after(() => rmSync(directory, { recursive: true, force: true }));
		cpSync("test/fixtures/biome/braces", directory, { recursive: true });
		const invalid = lint(join(directory, "invalid.js"));
		const valid = lint(join(directory, "valid.js"));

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

	const restrictions = [
		["feature-service.ts", "./other-service.ts"],
		["feature-service.ts", "./feature-dao.ts"],
		["feature-service.ts", "#db/types.ts"],
		["feature-service.ts", "../../db/types.ts"],
		["feature-service.ts", "fastify"],
		["feature-service.ts", "@fastify/cors"],
		["feature-service.ts", "kysely"],
		["feature-service.ts", "typebox"],
		["feature-dao.ts", "./feature-routes.ts"],
		["feature-dao.ts", "./feature-schemas.ts"],
		["feature-dao.ts", "fastify"],
		["feature-dao.ts", "@fastify/cors"],
		["feature-dao.ts", "typebox"],
		["feature-routes.ts", "./feature-dao.ts"],
		["feature-routes.ts", "#db/types.ts"],
		["feature-routes.ts", "kysely"],
		["feature-schemas.ts", "./feature-dao.ts"],
		["feature-schemas.ts", "#src/db/types.ts"],
		["feature-schemas.ts", "kysely"],
	] as const;

	for (const [file, module] of restrictions) {
		it(`rejects ${module} in ${file}`, (t) => {
			const directory = mkdtempSync(join(tmpdir(), "biome-import-"));
			t.after(() => rmSync(directory, { recursive: true, force: true }));
			const path = join(directory, file);
			writeFileSync(
				path,
				`import "${module}";\nexport * from "${module}";\nimport("${module}");\n`,
			);
			const result = lint(path);

			assert.equal(result.status, 1, result.stderr);
			assert.equal(
				JSON.parse(result.stdout).diagnostics.filter(
					(diagnostic: { category: string }) =>
						diagnostic.category === "lint/style/noRestrictedImports",
				).length,
				3,
				result.stdout,
			);
		});
	}

	for (const [file, module] of [
		["feature-service.ts", "node:fs"],
		["feature-service.ts", "#shared/errors.ts"],
		["feature-dao.ts", "./feature-service.ts"],
		["feature-dao.ts", "kysely"],
		["feature-routes.ts", "fastify"],
		["app.ts", "./feature-dao.ts"],
		["app.ts", "fastify"],
	] as const) {
		it(`allows ${module} in ${file}`, (t) => {
			const directory = mkdtempSync(join(tmpdir(), "biome-import-"));
			t.after(() => rmSync(directory, { recursive: true, force: true }));
			const path = join(directory, file);
			writeFileSync(path, `export * from "${module}";\n`);
			const result = lint(path);

			assert.equal(result.status, 0, result.stdout || result.stderr);
		});
	}
});
