---

name: implement-node-code
description: "Implement Node.js code."
disable-model-invocation: true
---

# Implement Node.js code

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

Read the relevant source code, existing tests, and repository instructions before making changes.

## Before writing code

Do these steps in order. They are required, not optional.

1. Call the Skill tool with `grounding-before-coding` before changing code you have not mapped yet, or when investigating a bug, a slowdown, or an intermittent failure.
2. Call the Skill tool with `scoping-changes` to guide the scope of implementation. Preserve the scope and decisions already agreed with the user, do not reopen settled decisions unless new information genuinely warrants it.
3. Call the Skill tool with `keeping-one-source-of-truth` when adding data, config, constants, enum-like values, or a cache that could exist in two places, or when two copies of a fact already disagree.
4. Call the Skill tool with `guarding-architecture` when the change crosses module boundaries, adds an import or call between modules, touches a critical path, or involves applying or writing an architecture rule.
5. Call the Skill tool with `testing-changes` to determine which tests the change needs (unit, integration, both, or neither).
6. Call the Skill tool with `node` and read its `rules/testing.md` and `rules/flaky-tests.md` files.
7. If the change needs unit tests, call the Skill tool with `writing-unit-tests`. If it needs integration tests involving Fastify, call the Skill tool with `fastify-best-practices` and read its `rules/testing.md` file.
8. Call the Skill tool with `tdd` where possible, at pre-agreed seams.

Do not skip the `testing-changes` step because the test types appear obvious or the user requests a particular test type.

Use `testing-changes` to determine the appropriate test granularity for each behavior, not for the change as a whole. Test at the lowest level that can establish correctness. Write integration tests where correctness depends on the interaction between components.

## Implementing

Implement the work following the guidance of the invoked skills.

Run typechecking regularly and run affected test files as changes are made.

Once done, call the Skill tool with `code-review` to review the work. Address its findings and report any that remain unresolved.

Call the Skill tool with `verifying-before-done` before final verification.

Run linting, typechecking, and the full test suite. Verify that the work satisfies the acceptance criteria. Report any checks that failed or could not be run.

Commit your work to the current branch once all required checks pass.
