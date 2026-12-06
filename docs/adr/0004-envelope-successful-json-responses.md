# Envelope successful JSON responses

Maria will wrap every successful JSON response in an object with a `data` field, containing an object for a single resource or an array for a collection. Empty collections use an empty array. An optional `meta` object holds response-level information, with its fields defined by each endpoint when needed. An optional `links` array is a further envelope field alongside `meta`. This reserves a consistent place for metadata without requiring a later change to the top-level response shape.

Successful operations that return no representation may use `204 No Content` without a body. Error responses continue to use the existing problem-details format. This replaces the current direct object and array responses, so the API and web client must move to the envelope together; other consumers must also update.
