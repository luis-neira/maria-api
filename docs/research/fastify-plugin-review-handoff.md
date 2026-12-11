# Fastify plugin review handoff

The user asked for a review of the API's plugins against the `fastify-best-practices` skill's `rules/plugins.md`, then asked the next session to continue the review and implement the changes. The previous session performed a static review only. It made no code changes and ran no tests.

## Next steps

1. Recheck the findings below against the current code and plugin rules. Continue the review for other actionable issues before deciding what to change.
2. Implement justified improvements, preserving the composition and lifecycle decisions in [ADR 0001](adr/0001-wire-services-in-build-app.md). Follow the repository's `AGENTS.md`, coding standards, and testing rules.
3. Run the appropriate checks and report the results, including any unaddressed findings or limitations.

## Findings to investigate

- `src/plugins/db.ts` accepts `connectionString` without runtime validation. The normal `src/server.ts` entry point checks `DATABASE_URL`, but callers of `buildApp()` or the plugin can supply a missing or empty value at runtime, allowing `pg` to use defaults. Consider rejecting invalid options before creating the pool and testing the failure.
- `src/plugins/api.ts` destructures and reconstructs the shared API options for autoload. Check whether passing the options through directly removes a maintenance hazard without changing behavior.
- The autoload depth and filename filter in `src/plugins/api.ts` can silently omit a resource route that does not follow the convention. Assess whether a focused registration check or clearer documentation is warranted; existing endpoint integration tests already provide some coverage.

The initial review found the database plugin's shared decorators and cleanup, API route encapsulation and prefix, and registration order consistent with the plugin guidance. Avoid adding factories, `after()` calls, or dependency metadata without a concrete need.

## Suggested skills

Invoke `fastify-best-practices` and read `rules/plugins.md`; invoke `principal-engineering`, `testing-changes`, and `verifying-before-done`. Invoke `handling-failures` if changing validation or error handling, and the applicable testing skill when writing tests.
