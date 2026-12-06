---

name: implement-node-code
description: "Implement Node.js code."
disable-model-invocation: true
---

# Implement node code

Implement the work described by the user, or in the spec, or tickets.

If the user passes a ticket reference, fetch it from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

## Before writing any code

Do these steps in order. They are required, not optional.

1. Call the Skill tool with `testing-changes` and use it to decide which tests the change needs (unit, integration, both, or neither). Do not decide the test types yourself.
2. Call the Skill tool with `node`. Read its `rules/testing.md` file to know how to write JavaScript tests in the "Node.js" application. Read its `rules/flaky-tests.md` file to handle tests that pass or fail intermittently without code changes.
3. If the change needs unit tests, call the Skill tool with `writing-unit-tests`. If it needs integration tests, call the Skill tool with `fastify-best-practices` and read its `rules/testing.md` file.
4. Call the Skill tool with `tdd` where possible, at pre-agreed seams.

Do not skip step 1 because the test type looks obvious. Even when the user's request names a test type, `testing-changes` decides which tests are owed.

## Implementing

Prefer the smallest test that can reliably detect the intended failure. Test observable behavior, not implementation details. Cover meaningful success, failure, and edge cases. Avoid redundant tests.

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

Once done, call the Skill tool with `code-review` to review the work.

## Testing Rules

- **When:** Write or update tests whenever behavior changes and existing tests do not sufficiently verify the intended behavior. Bug fixes require regression tests. Call the Skill tool with `testing-changes` to provide you with an authoritative guide in helping you decide.
- **Unit:** Test behavior whose correctness can be established in isolation. Call the Skill tool with `writing-unit-tests` to provide you with an authoritative guide in writing unit tests.
- **Integration:** Test behavior whose correctness depends on the actual interaction between components, systems, or infrastructure. Call the Skill tool `fastify-best-practices` and read the its `rules/testing.md` file to know how to write integration tests for the web framework "fastify".
- **Both:** When independent logic and integration each introduce distinct failure modes.
- **Neither:** When behavior remains unchanged and is sufficiently covered by existing tests.
