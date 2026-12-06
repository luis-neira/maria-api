import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, describe, it } from "node:test";

import { PGlite } from "@electric-sql/pglite";

async function violations(
	db: PGlite,
	notices: string[] = [],
): Promise<string[]> {
	const result = await db.query<{ violation: string }>(`
		SELECT 'table:' || t.relname AS violation FROM pg_class t
		JOIN pg_namespace n ON n.oid = t.relnamespace
		WHERE n.nspname = 'public' AND t.relkind IN ('r', 'p') AND t.relname !~ '^[a-z][a-z0-9_]*s$' AND t.relname <> 'states_of_life'
		UNION ALL
		SELECT 'primary:' || c.conname FROM pg_constraint c JOIN pg_class t ON t.oid = c.conrelid
		WHERE c.connamespace = 'public'::regnamespace AND c.contype = 'p' AND c.conname <> t.relname || '_pkey'
		UNION ALL
		SELECT 'unique:' || c.conname FROM pg_constraint c JOIN pg_class t ON t.oid = c.conrelid
		WHERE c.connamespace = 'public'::regnamespace AND c.contype = 'u'
		AND (left(c.conname, length(t.relname) + 1) <> t.relname || '_' OR right(c.conname, 4) <> '_key' OR length(c.conname) <= length(t.relname) + 5)
		UNION ALL
		SELECT 'foreign:' || c.conname FROM pg_constraint c
		WHERE c.connamespace = 'public'::regnamespace AND c.contype = 'f' AND right(c.conname, 5) <> '_fkey'
		UNION ALL
		SELECT 'check:' || c.conname FROM pg_constraint c
		WHERE c.connamespace = 'public'::regnamespace AND c.contype = 'c' AND NOT EXISTS (
			SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.conrelid AND a.attnum > 0 AND NOT a.attisdropped
			AND left(c.conname, length(a.attname) + 1) = a.attname || '_'
		)
		UNION ALL
		SELECT 'sequence:' || s.relname FROM pg_class s
		JOIN pg_namespace n ON n.oid = s.relnamespace
		LEFT JOIN pg_depend d ON d.objid = s.oid AND d.classid = 'pg_class'::regclass AND d.refclassid = 'pg_class'::regclass AND d.deptype IN ('a', 'i')
		LEFT JOIN pg_class t ON t.oid = d.refobjid
		LEFT JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = d.refobjsubid
		WHERE n.nspname = 'public' AND s.relkind = 'S' AND (a.attname IS NULL OR s.relname <> t.relname || '_' || a.attname || '_seq')
		UNION ALL
		SELECT 'foreign-column:' || a.attname FROM pg_constraint c
		JOIN LATERAL unnest(c.conkey, c.confkey) AS keys(local_num, remote_num) ON true
		JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = keys.local_num
		JOIN pg_attribute r ON r.attrelid = c.confrelid AND r.attnum = keys.remote_num
		WHERE c.connamespace = 'public'::regnamespace AND c.contype = 'f' AND right(a.attname, length(r.attname) + 1) <> '_' || r.attname
		UNION ALL
		SELECT 'length:' || name FROM (
			SELECT relname AS name FROM pg_class WHERE relnamespace = 'public'::regnamespace
			UNION ALL SELECT conname FROM pg_constraint WHERE connamespace = 'public'::regnamespace
			UNION ALL SELECT a.attname FROM pg_attribute a JOIN pg_class t ON t.oid = a.attrelid WHERE t.relnamespace = 'public'::regnamespace AND a.attnum > 0 AND NOT a.attisdropped
		) identifiers WHERE octet_length(name) > 63
	`);
	const identifiers = await db.query<{ name: string }>(`
		SELECT relname AS name FROM pg_class WHERE relnamespace = 'public'::regnamespace
		UNION ALL SELECT conname FROM pg_constraint WHERE connamespace = 'public'::regnamespace
		UNION ALL SELECT typname FROM pg_type WHERE typnamespace = 'public'::regnamespace
		UNION ALL SELECT proname FROM pg_proc WHERE pronamespace = 'public'::regnamespace
		UNION ALL SELECT collname FROM pg_collation WHERE collnamespace = 'public'::regnamespace
		UNION ALL SELECT conname FROM pg_conversion WHERE connamespace = 'public'::regnamespace
		UNION ALL SELECT oprname FROM pg_operator WHERE oprnamespace = 'public'::regnamespace
		UNION ALL SELECT opcname FROM pg_opclass WHERE opcnamespace = 'public'::regnamespace
		UNION ALL SELECT opfname FROM pg_opfamily WHERE opfnamespace = 'public'::regnamespace
		UNION ALL SELECT stxname FROM pg_statistic_ext WHERE stxnamespace = 'public'::regnamespace
		UNION ALL SELECT cfgname FROM pg_ts_config WHERE cfgnamespace = 'public'::regnamespace
		UNION ALL SELECT dictname FROM pg_ts_dict WHERE dictnamespace = 'public'::regnamespace
		UNION ALL SELECT prsname FROM pg_ts_parser WHERE prsnamespace = 'public'::regnamespace
		UNION ALL SELECT tmplname FROM pg_ts_template WHERE tmplnamespace = 'public'::regnamespace
		UNION ALL SELECT tgname FROM pg_trigger WHERE tgrelid IN (SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace)
		UNION ALL SELECT rulename FROM pg_rules WHERE schemaname = 'public'
		UNION ALL SELECT polname FROM pg_policy WHERE polrelid IN (SELECT oid FROM pg_class WHERE relnamespace = 'public'::regnamespace)
		UNION ALL SELECT a.attname FROM pg_attribute a JOIN pg_class t ON t.oid = a.attrelid WHERE t.relnamespace = 'public'::regnamespace AND a.attnum > 0 AND NOT a.attisdropped
	`);
	const names = new Set(identifiers.rows.map((row) => row.name));
	const truncated = notices.flatMap((notice) => {
		const match = /^identifier "(.*)" will be truncated to "(.*)"$/.exec(
			notice,
		);

		return match && names.has(match[2]) ? [`length:${match[1]}`] : [];
	});

	return [...result.rows.map((row) => row.violation), ...truncated];
}

describe("database naming conventions", () => {
	const db = new PGlite();
	const bad = new PGlite();
	const notices: string[] = [];
	const badNotices: string[] = [];

	before(async () => {
		for (const file of (await readdir("db/migrations"))
			.filter((name) => name.endsWith(".sql"))
			.sort()) {
			await db.exec(await readFile(`db/migrations/${file}`, "utf8"), {
				onNotice: (notice) => notices.push(notice.message ?? ""),
			});
		}

		await bad.exec(
			`
			CREATE TABLE "BadTable" (id integer CONSTRAINT wrong_primary PRIMARY KEY, value integer CONSTRAINT wrong_check CHECK (value > 0), CONSTRAINT wrong_unique UNIQUE (value));
			CREATE TABLE states_of_life (id integer PRIMARY KEY);
			CREATE TABLE parents (id integer PRIMARY KEY);
			CREATE TABLE children (id integer PRIMARY KEY, parent integer CONSTRAINT wrong_foreign REFERENCES parents(id));
			CREATE SEQUENCE wrong_sequence;
			ALTER SEQUENCE wrong_sequence OWNED BY children.id;
			CREATE TABLE "abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnop" (id integer);
			CREATE TYPE "enum_abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnop" AS ENUM ('one');
			CREATE FUNCTION "function_abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnop"() RETURNS integer LANGUAGE sql AS 'SELECT 1';
		`,
			{ onNotice: (notice) => badNotices.push(notice.message ?? "") },
		);
	});
	after(async () => {
		await db.close();
		await bad.close();
	});

	it("detects a table name that is not plural snake case", async () => {
		assert.ok((await violations(bad)).includes("table:BadTable"));
	});
	it("accepts the irregular plural states_of_life", async () => {
		assert.ok(!(await violations(bad)).includes("table:states_of_life"));
	});

	it("reports the other malformed identifiers", async () => {
		const found = await violations(bad);
		for (const expected of [
			"primary:wrong_primary",
			"unique:wrong_unique",
			"foreign:wrong_foreign",
			"check:wrong_check",
			"sequence:wrong_sequence",
			"foreign-column:parent",
		]) {
			assert.ok(
				found.includes(expected),
				`missing ${expected}: ${found.join(", ")}`,
			);
		}
	});

	it("reports identifiers truncated by PostgreSQL that remain in the schema", async () => {
		assert.ok(
			(await violations(bad, badNotices)).includes(
				"length:abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnop",
			),
		);
	});

	it("reports truncated enum and function names", async () => {
		const found = await violations(bad, badNotices);
		assert.ok(
			found.includes(
				"length:enum_abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnop",
			),
		);
		assert.ok(
			found.includes(
				"length:function_abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnop",
			),
		);
	});

	it("accepts the migrated schema", async () => {
		assert.deepEqual(await violations(db, notices), []);
	});
});
