import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { Type } from "typebox";

import {
	makeSuccessSchema,
	successResponse,
} from "#shared/success-response.ts";

describe("successResponse", () => {
	it("preserves undefined data instead of replacing it with null", () => {
		assert.deepEqual(successResponse(undefined), { data: undefined });
	});
});

describe("makeSuccessSchema", () => {
	it("declares only data, defaulting to null, when nothing is opted into", () => {
		const schema = makeSuccessSchema().build();

		assert.deepEqual(Object.keys(schema.properties), ["data"]);
		assert.deepEqual(schema.properties.data, Type.Null());
	});

	it("uses the given data schema", () => {
		const schema = makeSuccessSchema(Type.String()).build();

		assert.deepEqual(schema.properties.data, Type.String());
	});

	it("declares meta as an optional generic record by default", () => {
		const schema = makeSuccessSchema().withMeta().build();

		assert.deepEqual(
			schema.properties.meta,
			Type.Optional(Type.Record(Type.String(), Type.Unknown())),
		);
	});

	it("replaces the default meta with a custom meta schema", () => {
		const meta = Type.Object({ count: Type.Number() });
		const schema = makeSuccessSchema().withMeta(meta).build();

		assert.deepEqual(schema.properties.meta, Type.Optional(meta));
	});

	it("declares links with the existing link schema", () => {
		const schema = makeSuccessSchema().withLinks().build();
		const link = Type.Object({
			rel: Type.String(),
			href: Type.String(),
			action: Type.Union([
				Type.Literal("GET"),
				Type.Literal("POST"),
				Type.Literal("PUT"),
				Type.Literal("PATCH"),
				Type.Literal("DELETE"),
			]),
		});

		assert.deepEqual(schema.properties.links, Type.Optional(Type.Array(link)));
	});

	it("gives the same schema when opting into both in either order", () => {
		const metaFirst = makeSuccessSchema().withMeta().withLinks().build();
		const linksFirst = makeSuccessSchema().withLinks().withMeta().build();

		assert.deepEqual(metaFirst, linksFirst);
		assert.deepEqual(Object.keys(metaFirst.properties).sort(), [
			"data",
			"links",
			"meta",
		]);
	});

	it("does not leak opt-ins from a reused base builder", () => {
		const base = makeSuccessSchema(Type.String());
		const withMeta = base.withMeta();

		withMeta.withLinks();

		assert.deepEqual(Object.keys(base.build().properties), ["data"]);
		assert.deepEqual(Object.keys(withMeta.build().properties), [
			"data",
			"meta",
		]);
	});

	it("types meta and links only when opted in", () => {
		const plain = makeSuccessSchema().build();
		const full = makeSuccessSchema().withMeta().withLinks().build();

		// @ts-expect-error meta was not opted into
		assert.equal(plain.properties.meta, undefined);
		// @ts-expect-error links were not opted into
		assert.equal(plain.properties.links, undefined);
		assert.ok(full.properties.meta);
		assert.ok(full.properties.links);
	});

	it("requires schema values for explicit schema types", () => {
		const data = Type.String();
		const meta = Type.Object({ count: Type.Number() });

		// @ts-expect-error A custom data type requires its schema value.
		makeSuccessSchema<typeof data>();
		// @ts-expect-error A custom meta type requires its schema value.
		makeSuccessSchema().withMeta<typeof meta>();
		// @ts-expect-error Undefined is not a string schema.
		makeSuccessSchema<typeof data>(undefined);
		// @ts-expect-error Undefined is not the custom metadata schema.
		makeSuccessSchema().withMeta<typeof meta>(undefined);

		assert.deepEqual(
			makeSuccessSchema<typeof data>(data).build().properties.data,
			data,
		);
		assert.deepEqual(
			makeSuccessSchema().withMeta<typeof meta>(meta).build().properties.meta,
			Type.Optional(meta),
		);
	});

	it("uses default schemas for explicit undefined", () => {
		const schema = makeSuccessSchema(undefined).withMeta(undefined).build();
		const data: ReturnType<typeof Type.Null> = schema.properties.data;
		const meta: ReturnType<
			typeof Type.Optional<ReturnType<typeof Type.Record>>
		> = schema.properties.meta;

		assert.deepEqual(data, Type.Null());
		assert.deepEqual(
			meta,
			Type.Optional(Type.Record(Type.String(), Type.Unknown())),
		);
	});

	it("replaces metadata when withMeta is called again", () => {
		const first = Type.Object({ first: Type.String() });
		const second = Type.Object({ second: Type.Number() });
		const schema = makeSuccessSchema().withMeta(first).withMeta(second).build();
		const meta: typeof second = schema.properties.meta;

		// @ts-expect-error The replacement metadata does not contain the old property.
		meta.properties.first;
		assert.deepEqual(meta, Type.Optional(second));
	});
});
