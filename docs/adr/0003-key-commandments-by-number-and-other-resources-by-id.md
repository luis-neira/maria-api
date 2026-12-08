# Key Commandments by number, and Church precepts and Gospel sayings by surrogate `id`

A Commandment is identified by its number: "the Fifth Commandment" always means the same Commandment, and sources agree on the Catholic numbering. So `commandments.number` is the primary key and Commandment Examination questions point at it through `commandment_number`. Church precepts and Gospel sayings have no number that identifies them. Sources differ in how they number and order the Church precepts, and the Order of Penance form does not number its Gospel sayings. Each of these resources is keyed by a surrogate `id`, and the number we stored becomes `display_order`, which records only the order we present them in. The API routes and response fields follow the keys. [Issue #58](https://github.com/luis-neira/maria-api/issues/58)

## Considered options

- **Surrogate `id` for all three resources.** This is uniform, and no resource would need its own rule. Rejected for Commandments: it adds a key that means nothing, because the number already identifies a Commandment and never changes. Clients and Examination questions would need an extra lookup from number to `id`.
- **Number as the key for all three resources.** Rejected for Church precepts and Gospel sayings: the number depends on the source's numbering or on our own presentation order, so a change in either would change the identity of the resource and break every question that points at it.

## Consequences

- The keys differ between similar resources, so a reader of the schema or the API must know which kind of key each resource has. This ADR is where the difference is explained.
- The database constrains Commandment numbers to 1 through 10. API lookups accept positive 32-bit integers and return 404 when no Commandment exists; invalid lookup identifiers return 400. This API behavior supersedes the original decision to return 400 for numbers outside 1 through 10 (issue #89).
- Display order has no upper bound and must be unique within its resource, so reordering means updating `display_order` and never the key.
- This change broke the API for clients. Routes and response fields were renamed to follow the keys, and the old routes and field names do not work during a transition. The breaking commits name the exact routes and fields.
- Constraint names appear in database errors, so external consumers should be checked before deploying, as `docs/database-naming.md` advises.
