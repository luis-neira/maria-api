# Coding style

These conventions apply to code added or changed by contributors and coding agents. Untouched code does not require a separate cleanup.

## Control-flow bodies

Use braces for control-flow bodies, including single statements. This applies to `if`, `else`, `for`, `while`, and similar constructs.

```ts
if (enabled) {
	start();
}
```

## Blank lines around control flow

Separate a control-flow block from neighboring statements in the same scope with a blank line. A block at the beginning or end of its scope does not need an extra blank line at that boundary. Keep connected clauses such as `else` and `catch` attached to their preceding block.

Keep related statements inside a block together when that improves readability.

```ts
const path = request.url;

if (enabled) {
	const result = process(path);
	reply.send(result);
} else {
	reply.send(null);
}

return reply;
```
