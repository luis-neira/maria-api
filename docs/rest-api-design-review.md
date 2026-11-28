# REST API design review

Maria API is a stateless, read-only JSON API at **Richardson maturity level 2**. Its routes model the Examination of Conscience domain, and its GET responses distinguish an empty collection, a missing resource, and invalid input. Clients need to know the paths in advance because responses contain no hypermedia links. The first improvements worth making are publishing a client contract and correcting two HTTP response behaviors. [Microsoft Azure Architecture Center guidance](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)

The review covers commit `c5b984d` and uses the repository's stated scope as a proof of concept. All 53 existing tests passed. Additional checks exercised the application through Fastify injection with the repository migrations and seed data loaded into a temporary PGlite database. The findings describe the application directly. Gateway and production behavior were outside the review. [Project scope](../README.md#L25) · [Integration fixture](../test/integration/app.test.ts#L12)

## Routes and existing contract

Each path below supports GET and HEAD. The API requires `x-api-key`. The separate `/health` route is public and reports process liveness. [Application registration](../src/app.ts#L56) · [API key hook](../src/plugins/api.ts#L15)

| Path | GET representation |
| --- | --- |
| `/api/commandments` | Commandments in number order |
| `/api/commandments/{number}` | One Commandment, identified by its number from 1 to 10 |
| `/api/commandments/{number}/questions` | Examination questions in position order |
| `/api/commandments/{number}/offenses` | Offenses grouped by category, with uncategorized Offenses in a separate array |
| `/api/church-precepts` | Church precepts in number order |
| `/api/church-precepts/{number}` | One Church precept, identified by its number from 1 to 5 |
| `/api/church-precepts/{number}/questions` | Examination questions in position order |

The URIs use plural nouns and stop at collection/item/collection. The business numbers make parent URIs meaningful, and grouping Offenses with their categories avoids separate calls for each category. Requests carry their credentials and resource identifiers, and the application stores no client session. GET handlers read data and return JSON. Invalid numbers return `400`. A valid number with no matching parent returns `404` on the detail and child routes. An existing parent with no children returns `200` with an empty question array or two empty Offense arrays. Errors use `application/problem+json`, and unexpected errors log their details server-side. [Commandment routes](../src/commandments/commandments-routes.ts#L29) · [Church precept routes](../src/church-precepts/church-precepts-routes.ts#L26) · [Offense grouping](../src/commandments/offenses/offenses-service.ts#L19) · [Problem responses](../src/app-handlers.ts#L12)

## Findings and priorities

### Fix the HTTP contract and publish it

1. **Return `405 Method Not Allowed` for unsupported methods on a recognized resource path.** With a valid key, `POST /api/commandments` and `PUT /api/commandments/1` returned `404` with no `Allow` header. Clients cannot distinguish a method error from a bad URL. Return `405` with `Allow: GET, HEAD` for these paths and preserve `404` for unknown paths. Cover both cases in integration tests. [Route fallback](../src/app-handlers.ts#L52) · [RFC 9110 §15.5.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6)
2. **Include an authentication challenge in `401` responses.** A GET without an API key returned a `401` problem response with no `WWW-Authenticate` header. RFC 9110 requires a challenge applicable to the resource. Define and document a challenge that matches the credential scheme the API actually accepts. Test both missing and invalid credentials. [API key hook](../src/plugins/api.ts#L19) · [RFC 9110 §15.5.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2)
3. **Publish a client-facing OpenAPI description.** The README shows how to start the service and send an API key, and the Fastify schemas cover path parameters and successful bodies. There is no published operation inventory or machine-readable description. Use the existing schemas as a starting point and describe API-key authentication, path ranges, required response fields, collection ordering and empty shapes, and problem responses. Verify the contract against the app in CI. [README quick start](../README.md#L32) · [Parent response schema](../src/commandments/commandments-routes.ts#L14) · [Offenses response schema](../src/commandments/offenses/offenses-routes.ts#L8)

### Decide what clients should rely on

| Area | Current behavior and proposed decision |
| --- | --- |
| Resource identity and storage coupling | Parent URLs use domain numbers, while payloads also expose database-generated `id` values. Questions expose the parent database key as `commandmentId` or `churchPreceptId`, which is distinct from the number clients need for the parent URL. The API does shape its responses independently of storage, particularly for grouped Offenses. Document which identifiers are stable across imports or reseeding before clients persist them. Treat removal or reinterpretation of existing IDs as a compatibility decision. [Number lookup test](../test/integration/app.test.ts#L238) · [Question projection](../src/commandments/questions/commandment-questions-repository.ts#L24) · [Identity migration](../db/migrations/00001-create-commandments.sql#L1) |
| Media types | An XML-only `Accept` header still gets `200 application/json`. Azure recommends returning `406` for an unsupported preference. HTTP also allows a server to disregard that preference. Document the JSON-only policy and choose explicitly whether clients should get `406`. JSON alone supports platform independence. Request-body media types and patch formats become relevant if write endpoints are introduced. [RFC 9110 §12.4.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-12.4.1) |
| Hypermedia | `GET /api` returns `404`, and current responses provide no links. Level 3 is the target. The migration below gives clients an entry point and runtime links to every catalog route. [Route registration](../src/plugins/api.ts#L27) · [Commandment representation](../src/commandments/commandments-routes.ts#L14) |
| Versioning | `/api` is an unversioned prefix. Independently deployed clients need a compatibility policy. Publish the existing URLs and response shapes as the first supported contract. Choose a versioning and deprecation policy before the first incompatible change. [API prefix](../src/app.ts#L56) |

### Add capabilities when usage calls for them

| Area | Assessment |
| --- | --- |
| Pagination, filtering, sorting, and projection | Collections have fixed ordering and no query-driven pagination, filtering, sorting, or field selection. `?limit=1` still returned all ten Commandments. The two top-level lists are bounded by database constraints at ten and five, so paging those lists offers little benefit. Child collections have no application-level item limit. Revisit bounded pagination and allowlisted filters or fields if those collections grow or clients need subsets. Define what paging means for the grouped Offenses representation before changing its shape. [Commandment bound](../db/migrations/00001-create-commandments.sql#L1) · [Church precept bound](../db/migrations/00007-create-church-precepts.sql#L1) · [Offense query](../src/commandments/offenses/offenses-repository.ts#L29) |
| Request count | A client displaying a Commandment with its questions and Offenses needs three resource requests when starting with the detail URI. Grouped Offenses already avoid one request per category. If loading all three is a common client workflow and measured latency warrants it, consider an optional combined representation. [Commandment routes](../src/commandments/commandments-routes.ts#L43) |
| Tracing and correlation | The server enables logging, and unexpected errors use the request logger. The app exposes no client-visible correlation ID or distributed trace propagation. An injected request carrying `X-Request-ID` and `traceparent` received neither header in the response. A response request ID would let clients quote a value that appears in logs. Propagate trace context if requests begin crossing service boundaries. [Logger configuration](../src/server.ts#L11) · [Error logging](../src/app-handlers.ts#L36) |
| Writes and asynchronous operations | The reference catalog exposes no mutations, so POST creation, PUT replacement and idempotency, PATCH media types, DELETE outcomes, and `202` polling workflows do not apply to the current API. |
| Partial binary responses | There are no binary endpoints or large binary fields. HEAD works and returns an empty body, as verified on a Commandment detail. Byte ranges and `206` can wait until the API serves large binaries. [Commandment representation](../src/commandments/commandments-routes.ts#L14) |
| Multitenancy | The application uses a single configured key and serves one shared catalog. The domain defines no tenant-owned records. If tenant-specific content becomes a requirement, define how requests identify tenants, how access is enforced, and how shared caches preserve isolation. [API key configuration](../src/app.ts#L19) · [Domain glossary](../GLOSSARY.md) |

## How to reach Richardson level 3

Give clients one starting URL, `/api`. A client that wants the Examination questions for the Fourth Commandment follows the Commandments collection link, selects the item link for number 4, then follows the questions link. The client knows what those link relations mean and gets each destination URL from the preceding response.

Use the standard HTTP `Link` header for the first release. This puts navigation alongside the representation and preserves the existing JSON bodies, including the bare arrays. The Azure examples put links inside JSON. An opt-in representation with links in the body can serve clients that need body-level navigation. [RFC 8288 §3](https://www.rfc-editor.org/rfc/rfc8288.html#section-3) · [Azure HATEOAS guidance](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design#implement-hateoas)

### Links to expose

| Response | Links |
| --- | --- |
| New authenticated `GET /api` | `self` and one link to each top-level collection, with distinct relations for Commandments and Church precepts |
| Commandments or Church precepts collection | `self`, `up` to `/api`, and one `item` per returned resource. Give each `item` a `number` parameter so clients can select it by its domain number independently of header order. |
| Commandment detail | `self`, `collection`, and separate links for its Examination questions and Offenses |
| Church precept detail | `self`, `collection`, and a link for its Examination questions |
| Examination questions or Offenses | `self` and `up` to the parent detail. Keep these links when the response has no children. |

Use the registered `self`, `item`, `collection`, and `up` relations. Publish the domain-specific relations as stable URI identifiers under a domain you control. The URI in `rel` identifies the relationship. The URI in angle brackets is the destination. Document GET as the traversal method for the catalog links. [IANA link relation registry](https://www.iana.org/assignments/link-relations) · [RFC 6573](https://www.rfc-editor.org/rfc/rfc6573.html) · [RFC 8288 §2](https://www.rfc-editor.org/rfc/rfc8288.html#section-2)

### Example traversal

Selected response headers for the Fourth Commandment workflow. The `api.example.com` relation identifiers are placeholders.

```http
GET /api

HTTP/1.1 200 OK
Link: </api/commandments>; rel="https://api.example.com/rels/commandments"
Link: </api/church-precepts>; rel="https://api.example.com/rels/church-precepts"

GET /api/commandments

HTTP/1.1 200 OK
Link: </api/commandments/4>; rel="item"; number="4"

GET /api/commandments/4

HTTP/1.1 200 OK
Link: </api/commandments/4/questions>; rel="https://api.example.com/rels/questions"
Link: </api/commandments/4/offenses>; rel="https://api.example.com/rels/offenses"
```

The next GET uses the questions link target exactly as returned, resolving it against the response URL. The same client can follow a different target if the server changes the advertised path. Clients authenticate each request and send the API key only to the configured API origin.

### Rollout and acceptance

1. Publish OpenAPI and a short guide to the link relations. Treat the entry URL, relation meanings, media types, and existing response fields as public contract. Document the domain numbers as the identifiers for selecting Commandments and Church precepts, and specify any persistence guarantees for database-generated IDs.
2. Add the entry route and link headers in the Fastify route layer. Build links from the registered paths and returned domain numbers, and advertise item links only for records the API returned. Confirm that the deployed gateway passes `Link` through. When browser clients call the API across origins, expose `Link` in the CORS response policy.
3. Add an integration test that starts with `/api` and discovers both collections, details, and child resources by following response links. Exercise empty collections and reverse links. In a client test, substitute a different target path for the same relation and verify the client follows it. Keep the existing body-shape assertions as compatibility checks.
