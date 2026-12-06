import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";

describe("feature layout check", () => {
	it("reports every test directory without a matching feature directory", (t) => {
		const root = mkdtempSync(join(tmpdir(), "feature-layout-"));
		t.after(() => rmSync(root, { recursive: true, force: true }));
		mkdirSync(join(root, "src/features/commandments"), { recursive: true });
		mkdirSync(join(root, "test/unit/features/commandments/questions"), {
			recursive: true,
		});
		mkdirSync(join(root, "test/integration/features/missing"), {
			recursive: true,
		});

		const result = spawnSync(
			process.execPath,
			[resolve("scripts/check-feature-layout.ts"), root],
			{ encoding: "utf8" },
		);

		assert.equal(result.status, 1);
		assert.match(
			result.stderr,
			/test\/unit\/features\/commandments\/questions/,
		);
		assert.match(result.stderr, /test\/integration\/features\/missing/);
	});

	it("accepts test directories mirrored by feature directories", (t) => {
		const root = mkdtempSync(join(tmpdir(), "feature-layout-"));
		t.after(() => rmSync(root, { recursive: true, force: true }));
		mkdirSync(join(root, "src/features/commandments/questions"), {
			recursive: true,
		});
		mkdirSync(join(root, "test/unit/features/commandments/questions"), {
			recursive: true,
		});
		mkdirSync(join(root, "test/integration/features/commandments"), {
			recursive: true,
		});

		const result = spawnSync(
			process.execPath,
			[resolve("scripts/check-feature-layout.ts"), root],
			{ encoding: "utf8" },
		);

		assert.equal(result.status, 0);
		assert.equal(result.stderr, "");
	});
});
