### Maria API to-do list

- [ ] Document the existing API in OpenAPI. Cover the seven resource routes, x-api-key authentication, response shapes, collection ordering, and error responses.
- [ ] Clarify which IDs the client should use. Use the domain number for Commandment and Church precept URLs. Document whether database-generated IDs are safe for the client to store.
- [ ] Fix unsupported-method responses. Return 405 with Allow: GET, HEAD for known paths and 404 for unknown paths.
- [ ] Fix authentication responses. Include a WWW-Authenticate challenge on 401 responses that matches the credential scheme.
- [ ] Define a CORS policy for browser clients, including allowed origins, methods, and headers.
- [ ] Test the client’s main workflows. Cover loading a Commandment and its questions and Offenses, loading a Church precept and its questions, and handling empty results and errors.

### Optional level 3 experiment

- [ ] Add an authenticated /api entry point and links for one workflow: Commandments → Commandment detail → Examination questions.
- [ ] Make the client follow those links. Change a destination URL in a test and verify that the client still reaches the questions.
- [ ] Decide whether to extend hypermedia to the remaining routes after trying it in the client.
