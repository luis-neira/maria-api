# Audience response envelopes

Successful JSON responses for Audience categories, Audiences, Audience examinations, Duties, and nested Examination question collections contain their result in `data`. A collection uses an array, including `[]` when it has no entries. Single-resource responses use an object. An optional `meta` object is reserved for response-level information when an endpoint defines it. An optional `links` array is also an envelope field alongside `meta`.

For example, an Audience category without Audiences returns `{ "data": [] }` from its Audiences collection. Missing resources and parents continue to return problem details; HEAD responses have no body. Clients consuming the previous direct objects and arrays must read the `data` property instead.
